package com.quotewise.service;

import com.quotewise.exception.QuotationValidationException;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class DatasetUploadService {

    private static final Set<String> ALLOWED_METHODS = Set.of("FIXED", "HOURLY", "FEATURE_BASED");

    public record ValidationError(int rowNumber, String field, String message, String rawValue) {}
    public record ParsedFeatureRow(
            String featureCode, String name, String category, String description,
            List<String> keywords, List<String> aliases, String pricingMethod,
            BigDecimal fixedPrice, BigDecimal baseHours, BigDecimal hourlyRate,
            List<String> dependencies, boolean optional, boolean required
    ) {}
    public record ParseResult(int totalRows, List<ParsedFeatureRow> validFeatures, List<ValidationError> errors) {}

    public ParseResult parseAndValidate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new QuotationValidationException("Uploaded file is empty.");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new QuotationValidationException("File exceeds 5MB upload limit.");
        }
        String fileName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        List<Map<String, String>> rawRows;
        try {
            if (fileName.endsWith(".csv")) {
                rawRows = parseCsv(file);
            } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
                rawRows = parseExcel(file);
            } else {
                throw new QuotationValidationException("Unsupported file format. Only .csv and .xlsx/.xls files are accepted.");
            }
        } catch (QuotationValidationException e) {
            throw e;
        } catch (Exception e) {
            throw new QuotationValidationException("Failed to parse spreadsheet: " + e.getMessage());
        }

        return validateRows(rawRows);
    }

    private List<Map<String, String>> parseCsv(MultipartFile file) throws Exception {
        List<Map<String, String>> rows = new ArrayList<>();
        try (InputStreamReader reader = new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8);
             CSVParser parser = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).setIgnoreEmptyLines(true).build().parse(reader)) {
            for (CSVRecord rec : parser) {
                Map<String, String> row = new LinkedHashMap<>();
                for (String header : parser.getHeaderNames()) {
                    row.put(header.trim().toLowerCase(), rec.get(header) == null ? "" : rec.get(header).trim());
                }
                rows.add(row);
            }
        }
        return rows;
    }

    private List<Map<String, String>> parseExcel(MultipartFile file) throws Exception {
        List<Map<String, String>> rows = new ArrayList<>();
        DataFormatter formatter = new DataFormatter();
        try (Workbook wb = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = wb.getSheetAt(0);
            if (sheet == null || sheet.getPhysicalNumberOfRows() < 2) return rows;
            Row headerRow = sheet.getRow(0);
            List<String> headers = new ArrayList<>();
            for (int c = 0; c < headerRow.getLastCellNum(); c++) {
                Cell cell = headerRow.getCell(c);
                headers.add(cell == null ? "col_" + c : formatter.formatCellValue(cell).trim().toLowerCase());
            }
            for (int r = 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;
                Map<String, String> map = new LinkedHashMap<>();
                boolean anyNonBlank = false;
                for (int c = 0; c < headers.size(); c++) {
                    Cell cell = row.getCell(c);
                    // Treat formulas/cells strictly as literal text, never evaluate macros/instructions
                    String val = cell == null ? "" : (cell.getCellType() == CellType.FORMULA ? cell.getCellFormula() : formatter.formatCellValue(cell).trim());
                    if (!val.isBlank()) anyNonBlank = true;
                    map.put(headers.get(c), val);
                }
                if (anyNonBlank) rows.add(map);
            }
        }
        return rows;
    }

    public ParseResult validateRows(List<Map<String, String>> rawRows) {
        List<ParsedFeatureRow> valid = new ArrayList<>();
        List<ValidationError> errors = new ArrayList<>();
        Set<String> allDeclaredNames = new HashSet<>();
        for (Map<String, String> r : rawRows) {
            String n = firstNonBlank(r, "feature_name", "featurename", "name");
            if (!n.isBlank()) allDeclaredNames.add(n.toLowerCase());
        }

        Set<String> seenNames = new HashSet<>();
        for (int i = 0; i < rawRows.size(); i++) {
            int rowNum = i + 2;
            Map<String, String> r = rawRows.get(i);
            boolean rowError = false;

            String code = firstNonBlank(r, "feature_id", "featurecode", "id");
            if (code.isBlank()) code = "FEAT-" + (100 + i);
            String name = firstNonBlank(r, "feature_name", "featurename", "name");
            String category = firstNonBlank(r, "category", "feature_category");
            if (category.isBlank()) category = "General";
            String desc = firstNonBlank(r, "description", "feature_description");
            String methodRaw = firstNonBlank(r, "pricing_method", "pricingmethod")
                    .toUpperCase().replaceAll("[\\s-]+", "_");

            if (name.isBlank()) {
                errors.add(new ValidationError(rowNum, "feature_name", "Feature name is required.", ""));
                rowError = true;
            } else if (!seenNames.add(name.toLowerCase())) {
                errors.add(new ValidationError(rowNum, "feature_name", "Duplicate feature name: " + name, name));
                rowError = true;
            }

            if (!ALLOWED_METHODS.contains(methodRaw)) {
                errors.add(new ValidationError(rowNum, "pricing_method", "Unsupported pricing method. Use FIXED, HOURLY, or FEATURE_BASED.", methodRaw));
                rowError = true;
            }

            BigDecimal fixedPrice = parseOptionalNonNegDecimal(firstNonBlank(r, "fixed_price", "fixedprice"), rowNum, "fixed_price", errors);
            BigDecimal baseHours = parseOptionalNonNegDecimal(firstNonBlank(r, "base_hours", "basehours"), rowNum, "base_hours", errors);
            BigDecimal hourlyRate = parseOptionalNonNegDecimal(firstNonBlank(r, "hourly_rate", "hourlyrate"), rowNum, "hourly_rate", errors);

            if (fixedPrice != null && fixedPrice.compareTo(BigDecimal.ZERO) < 0) rowError = true;
            if (baseHours != null && baseHours.compareTo(BigDecimal.ZERO) < 0) rowError = true;
            if (hourlyRate != null && hourlyRate.compareTo(BigDecimal.ZERO) < 0) rowError = true;

            if ("FIXED".equals(methodRaw) && fixedPrice == null) {
                errors.add(new ValidationError(rowNum, "fixed_price", "FIXED pricing method requires fixed_price.", ""));
                rowError = true;
            }
            if (("HOURLY".equals(methodRaw) || "FEATURE_BASED".equals(methodRaw)) && baseHours == null) {
                errors.add(new ValidationError(rowNum, "base_hours", methodRaw + " requires base_hours.", ""));
                rowError = true;
            }

            List<String> deps = splitList(firstNonBlank(r, "dependencies"));
            for (String dep : deps) {
                if (dep.equalsIgnoreCase(name)) {
                    errors.add(new ValidationError(rowNum, "dependencies", "Feature cannot depend on itself.", dep));
                    rowError = true;
                } else if (!allDeclaredNames.contains(dep.toLowerCase())) {
                    errors.add(new ValidationError(rowNum, "dependencies", "Dependency '" + dep + "' not found in dataset.", dep));
                    rowError = true;
                }
            }

            boolean required = !"false".equalsIgnoreCase(firstNonBlank(r, "required"));
            boolean optional = "true".equalsIgnoreCase(firstNonBlank(r, "optional", "is_optional")) || !required;

            if (!rowError) {
                valid.add(new ParsedFeatureRow(
                        code, name, category, desc.isBlank() ? name + " module" : desc,
                        splitList(firstNonBlank(r, "keywords")),
                        splitList(firstNonBlank(r, "aliases")),
                        methodRaw, fixedPrice, baseHours, hourlyRate, deps, optional, required
                ));
            }
        }
        return new ParseResult(rawRows.size(), valid, errors);
    }

    private BigDecimal parseOptionalNonNegDecimal(String raw, int rowNum, String field, List<ValidationError> errors) {
        if (raw == null || raw.isBlank()) return null;
        try {
            BigDecimal val = new BigDecimal(raw);
            if (val.compareTo(BigDecimal.ZERO) < 0) {
                errors.add(new ValidationError(rowNum, field, "Value cannot be negative.", raw));
            }
            return val;
        } catch (NumberFormatException e) {
            errors.add(new ValidationError(rowNum, field, "Invalid numeric value.", raw));
            return new BigDecimal("-1");
        }
    }

    private String firstNonBlank(Map<String, String> row, String... keys) {
        for (String k : keys) {
            String v = row.get(k);
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private List<String> splitList(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        return Arrays.stream(raw.split("[;|,]")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
