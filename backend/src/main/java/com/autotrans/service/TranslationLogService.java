package com.autotrans.service;

import com.autotrans.dto.UsageStatistics;
import com.autotrans.entity.ApiKey;
import com.autotrans.entity.TranslationLog;
import com.autotrans.entity.UserProfile;
import com.autotrans.repository.TranslationLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TranslationLogService {

    private final TranslationLogRepository translationLogRepository;

    @Transactional
    public TranslationLog logTranslation(UserProfile userProfile, ApiKey apiKey,
                                          String sourceLanguage, String targetLanguage,
                                          int characterCount, TranslationLog.TranslationType translationType,
                                          String fileName, boolean successful, String errorMessage) {
        TranslationLog log = TranslationLog.builder()
                .userProfile(userProfile)
                .apiKey(apiKey)
                .sourceLanguage(sourceLanguage)
                .targetLanguage(targetLanguage)
                .characterCount(characterCount)
                .translationType(translationType)
                .fileName(fileName)
                .successful(successful)
                .errorMessage(errorMessage)
                .build();

        return translationLogRepository.save(log);
    }

    public List<TranslationLog> getUserTranslationHistory(UserProfile userProfile) {
        return translationLogRepository.findByUserProfileOrderByTimestampDesc(userProfile);
    }

    public List<TranslationLog> getTranslationsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return translationLogRepository.findByTimestampBetween(startDate, endDate);
    }

    public List<TranslationLog> getUserTranslationsByDateRange(UserProfile userProfile,
                                                                 LocalDateTime startDate,
                                                                 LocalDateTime endDate) {
        return translationLogRepository.findByUserProfileAndTimestampBetween(userProfile, startDate, endDate);
    }

    public UsageStatistics getUserStatistics(UserProfile userProfile) {
        List<TranslationLog> logs = translationLogRepository.findByUserProfile(userProfile);

        long totalTranslations = logs.stream().filter(TranslationLog::getSuccessful).count();
        long totalCharacters = logs.stream()
                .filter(TranslationLog::getSuccessful)
                .mapToLong(TranslationLog::getCharacterCount)
                .sum();

        Map<TranslationLog.TranslationType, Long> byType = logs.stream()
                .filter(TranslationLog::getSuccessful)
                .collect(Collectors.groupingBy(TranslationLog::getTranslationType, Collectors.counting()));

        return UsageStatistics.builder()
                .userId(userProfile.getId())
                .username(userProfile.getUsername())
                .totalTranslations(totalTranslations)
                .totalCharacters(totalCharacters)
                .translationsByType(byType)
                .translationLimit(userProfile.getTranslationLimit())
                .charactersUsed(userProfile.getCharactersUsed())
                .build();
    }

    public List<UsageStatistics> getAllUsageStatistics() {
        return translationLogRepository.findAll().stream()
                .collect(Collectors.groupingBy(TranslationLog::getUserProfile))
                .entrySet().stream()
                .map(entry -> {
                    UserProfile userProfile = entry.getKey();
                    List<TranslationLog> logs = entry.getValue();

                    long totalTranslations = logs.stream().filter(TranslationLog::getSuccessful).count();
                    long totalCharacters = logs.stream()
                            .filter(TranslationLog::getSuccessful)
                            .mapToLong(TranslationLog::getCharacterCount)
                            .sum();

                    Map<TranslationLog.TranslationType, Long> byType = logs.stream()
                            .filter(TranslationLog::getSuccessful)
                            .collect(Collectors.groupingBy(TranslationLog::getTranslationType, Collectors.counting()));

                    return UsageStatistics.builder()
                            .userId(userProfile.getId())
                            .username(userProfile.getUsername())
                            .totalTranslations(totalTranslations)
                            .totalCharacters(totalCharacters)
                            .translationsByType(byType)
                            .translationLimit(userProfile.getTranslationLimit())
                            .charactersUsed(userProfile.getCharactersUsed())
                            .build();
                })
                .collect(Collectors.toList());
    }
}
