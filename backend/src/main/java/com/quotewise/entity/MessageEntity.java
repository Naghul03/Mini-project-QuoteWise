package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "messages")
public class MessageEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "conversation_id", nullable = false, length = 64)
    private String conversationId;

    @Column(name = "sender_id", nullable = false, length = 64)
    private String senderId;

    @Column(name = "sender_name", nullable = false, length = 150)
    private String senderName;

    @Column(name = "sender_type", nullable = false, length = 30)
    private String senderType; // CUSTOMER, COMPANY, AI_ASSISTANT

    @Column(name = "message_type", nullable = false, length = 30)
    private String messageType = "TEXT";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "is_simulated_ai", nullable = false)
    private boolean simulatedAi = false;

    @Column(name = "read_by_customer", nullable = false)
    private boolean readByCustomer = false;

    @Column(name = "read_by_company", nullable = false)
    private boolean readByCompany = false;

    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }
    public String getSenderId() { return senderId; }
    public void setSenderId(String senderId) { this.senderId = senderId; }
    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }
    public String getSenderType() { return senderType; }
    public void setSenderType(String senderType) { this.senderType = senderType; }
    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public boolean isSimulatedAi() { return simulatedAi; }
    public void setSimulatedAi(boolean simulatedAi) { this.simulatedAi = simulatedAi; }
    public boolean isReadByCustomer() { return readByCustomer; }
    public void setReadByCustomer(boolean readByCustomer) { this.readByCustomer = readByCustomer; }
    public boolean isReadByCompany() { return readByCompany; }
    public void setReadByCompany(boolean readByCompany) { this.readByCompany = readByCompany; }
    public String getMetadataJson() { return metadataJson; }
    public void setMetadataJson(String metadataJson) { this.metadataJson = metadataJson; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
