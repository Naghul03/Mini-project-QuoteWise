package com.quotewise.config;

import com.quotewise.entity.ConversationEntity;
import com.quotewise.entity.UserEntity;
import com.quotewise.exception.TenantAccessDeniedException;
import com.quotewise.repository.ConversationRepository;
import com.quotewise.repository.UserRepository;
import com.quotewise.security.JwtService;
import com.quotewise.security.QuoteWisePrincipal;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.List;
import java.util.Optional;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Value("${quotewise.security.cors-allowed-origins:http://localhost:5173,http://127.0.0.1:5173}")
    private String allowedOrigins;

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final ConversationRepository conversationRepository;

    public WebSocketConfig(
            JwtService jwtService,
            UserRepository userRepository,
            ConversationRepository conversationRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.conversationRepository = conversationRepository;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) return message;

                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        String token = authHeader.substring(7).trim();
                        Claims claims = jwtService.parseToken(token);
                        Optional<UserEntity> uOpt = userRepository.findById(claims.getSubject());
                        if (uOpt.isPresent()) {
                            UserEntity u = uOpt.get();
                            QuoteWisePrincipal p = new QuoteWisePrincipal(u.getId(), u.getEmail(), u.getRole(), u.getCompanyId(), u.getName());
                            accessor.setUser(new UsernamePasswordAuthenticationToken(p, null, List.of()));
                        }
                    }
                }

                if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                    String dest = accessor.getDestination();
                    if (!(accessor.getUser() instanceof UsernamePasswordAuthenticationToken auth)
                            || !(auth.getPrincipal() instanceof QuoteWisePrincipal principal)) {
                        throw new TenantAccessDeniedException("WebSocket authentication required.");
                    }

                    if (dest != null && dest.startsWith("/topic/conversations/")) {
                        String convId = dest.substring("/topic/conversations/".length());
                        ConversationEntity conv = conversationRepository.findById(convId)
                                .orElseThrow(() -> new TenantAccessDeniedException("Conversation not found."));
                        boolean isParticipant = principal.userId().equals(conv.getCustomerId())
                                || (principal.companyId() != null && principal.companyId().equals(conv.getCompanyId()));
                        if (!isParticipant) {
                            throw new TenantAccessDeniedException("Unauthorized WebSocket subscription to conversation.");
                        }
                    } else if (dest != null && dest.startsWith("/topic/notifications/")) {
                        String targetUserId = dest.substring("/topic/notifications/".length());
                        if (!principal.userId().equals(targetUserId)) {
                            throw new TenantAccessDeniedException("Unauthorized WebSocket notification subscription.");
                        }
                    }
                }
                return message;
            }
        });
    }
}
