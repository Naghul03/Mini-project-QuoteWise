package com.quotewise.service;

import com.quotewise.entity.NotificationEntity;
import com.quotewise.repository.NotificationRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(
            NotificationRepository notificationRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.notificationRepository = notificationRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public NotificationEntity notifyUser(
            String userId,
            String companyId,
            String type,
            String title,
            String message,
            String linkPath
    ) {
        NotificationEntity n = new NotificationEntity();
        n.setId("notif_" + UUID.randomUUID().toString().substring(0, 8));
        n.setUserId(userId);
        n.setCompanyId(companyId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message.length() > 490 ? message.substring(0, 490) : message);
        n.setLinkPath(linkPath);
        n.setRead(false);
        n.setCreatedAt(Instant.now());
        NotificationEntity saved = notificationRepository.save(n);
        try {
            messagingTemplate.convertAndSend("/topic/notifications/" + userId, saved);
        } catch (Exception ignored) {
        }
        return saved;
    }
}
