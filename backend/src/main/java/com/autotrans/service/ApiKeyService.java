package com.autotrans.service;

import com.autotrans.entity.ApiKey;
import com.autotrans.entity.UserProfile;
import com.autotrans.repository.ApiKeyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ApiKeyService {

    private final ApiKeyRepository apiKeyRepository;

    @Transactional
    public ApiKey createApiKey(UserProfile userProfile, String name, String description) {
        ApiKey apiKey = ApiKey.builder()
                .userProfile(userProfile)
                .name(name)
                .description(description)
                .active(true)
                .build();

        return apiKeyRepository.save(apiKey);
    }

    public List<ApiKey> getUserApiKeys(UserProfile userProfile) {
        return apiKeyRepository.findByUserProfile(userProfile);
    }

    public Optional<ApiKey> findByKeyValue(String keyValue) {
        return apiKeyRepository.findByKeyValue(keyValue);
    }

    @Transactional
    public void updateLastUsed(ApiKey apiKey) {
        apiKey.setLastUsedAt(LocalDateTime.now());
        apiKeyRepository.save(apiKey);
    }

    @Transactional
    public void deactivateApiKey(Long apiKeyId, UserProfile userProfile) {
        ApiKey apiKey = apiKeyRepository.findById(apiKeyId)
                .orElseThrow(() -> new RuntimeException("API key not found"));

        if (!apiKey.getUserProfile().getId().equals(userProfile.getId())) {
            throw new RuntimeException("Unauthorized to deactivate this API key");
        }

        apiKey.setActive(false);
        apiKeyRepository.save(apiKey);
    }

    @Transactional
    public void deleteApiKey(Long apiKeyId, UserProfile userProfile) {
        ApiKey apiKey = apiKeyRepository.findById(apiKeyId)
                .orElseThrow(() -> new RuntimeException("API key not found"));

        if (!apiKey.getUserProfile().getId().equals(userProfile.getId())) {
            throw new RuntimeException("Unauthorized to delete this API key");
        }

        apiKeyRepository.delete(apiKey);
    }
}
