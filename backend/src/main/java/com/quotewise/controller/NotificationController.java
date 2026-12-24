package com.quotewise.controller;

import com.quotewise.entity.NotificationEntity;
import com.quotewise.exception.TenantAccessDeniedException;
import com.quotewise.repository.NotificationRepository;
import com.quotewise.security.QuoteWisePrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public List<NotificationEntity> listMine(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(principal.userId());
    }

    @PostMapping("/{id}/read")
    public NotificationEntity markRead(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        NotificationEntity n = notificationRepository.findById(id).orElseThrow();
        if (!principal.userId().equals(n.getUserId())) {
            throw new TenantAccessDeniedException("Cannot modify another user's notification.");
        }
        n.setRead(true);
        return notificationRepository.save(n);
    }

    @PostMapping("/read-all")
    public Map<String, String> markAllRead(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        List<NotificationEntity> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(principal.userId());
        for (NotificationEntity n : list) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        }
        return Map.of("status", "OK");
    }
}
