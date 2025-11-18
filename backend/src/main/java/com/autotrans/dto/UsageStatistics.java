package com.autotrans.dto;

import com.autotrans.entity.TranslationLog;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsageStatistics {
    private Long userId;
    private String username;
    private Long totalTranslations;
    private Long totalCharacters;
    private Map<TranslationLog.TranslationType, Long> translationsByType;
    private Long translationLimit;
    private Long charactersUsed;
}
