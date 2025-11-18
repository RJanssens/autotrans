package com.autotrans.controller;

import com.autotrans.dto.CreateApiKeyRequest;
import com.autotrans.entity.ApiKey;
import com.autotrans.entity.UserProfile;
import com.autotrans.service.ApiKeyService;
import com.autotrans.service.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api-keys")
@RequiredArgsConstructor
@Slf4j
public class ApiKeyController {

    private final ApiKeyService apiKeyService;
    private final UserProfileService userProfileService;

    @GetMapping
    public ResponseEntity<List<ApiKey>> getUserApiKeys(Authentication authentication) {
        UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);
        return ResponseEntity.ok(apiKeyService.getUserApiKeys(userProfile));
    }

    @PostMapping
    public ResponseEntity<ApiKey> createApiKey(@Valid @RequestBody CreateApiKeyRequest request,
                                                 Authentication authentication) {
        UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);
        ApiKey apiKey = apiKeyService.createApiKey(userProfile, request.getName(), request.getDescription());
        return ResponseEntity.ok(apiKey);
    }

    @DeleteMapping("/{apiKeyId}")
    public ResponseEntity<Void> deleteApiKey(@PathVariable Long apiKeyId,
                                               Authentication authentication) {
        UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);
        apiKeyService.deleteApiKey(apiKeyId, userProfile);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{apiKeyId}/deactivate")
    public ResponseEntity<Void> deactivateApiKey(@PathVariable Long apiKeyId,
                                                   Authentication authentication) {
        UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);
        apiKeyService.deactivateApiKey(apiKeyId, userProfile);
        return ResponseEntity.noContent().build();
    }
}
