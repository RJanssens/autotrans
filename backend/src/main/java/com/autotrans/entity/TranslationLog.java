package com.autotrans.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "translation_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TranslationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_profile_id")
    private UserProfile userProfile;

    @ManyToOne
    @JoinColumn(name = "api_key_id")
    private ApiKey apiKey;

    @Column(nullable = false)
    private String sourceLanguage;

    @Column(nullable = false)
    private String targetLanguage;

    @Column(nullable = false)
    private Integer characterCount;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TranslationType translationType;

    private String fileName;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(nullable = false)
    private Boolean successful;

    private String errorMessage;

    public enum TranslationType {
        TEXT,
        FILE_PDF,
        FILE_WORD,
        FILE_EXCEL
    }

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
