package com.autotrans.controller;

import com.autotrans.dto.TranslationRequest;
import com.autotrans.dto.TranslationResponse;
import com.autotrans.entity.ApiKey;
import com.autotrans.entity.TranslationLog;
import com.autotrans.entity.UserProfile;
import com.autotrans.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/translate")
@RequiredArgsConstructor
@Slf4j
public class TranslationController {

    private final DeepLService deepLService;
    private final UserProfileService userProfileService;
    private final TranslationLogService translationLogService;
    private final ApiKeyService apiKeyService;
    private final RateLimitService rateLimitService;

    @PostMapping("/text")
    public ResponseEntity<?> translateText(@Valid @RequestBody TranslationRequest request,
                                            Authentication authentication) {
        try {
            UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);

            // Check rate limit
            if (!rateLimitService.allowRequest(userProfile)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body("Rate limit exceeded. Please try again later.");
            }

            // Check quota
            if (!userProfileService.hasRemainingQuota(userProfile, request.getText().length())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Translation quota exceeded. Please contact administrator.");
            }

            // Translate
            TranslationResponse response = deepLService.translateText(request);

            // Update usage
            userProfileService.incrementCharactersUsed(userProfile, response.getCharacterCount());

            // Log translation
            translationLogService.logTranslation(
                    userProfile,
                    null,
                    request.getSourceLanguage(),
                    request.getTargetLanguage(),
                    response.getCharacterCount(),
                    TranslationLog.TranslationType.TEXT,
                    null,
                    true,
                    null
            );

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Translation failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage());
        }
    }

    @PostMapping("/text/realtime")
    public Mono<ResponseEntity<?>> translateTextRealtime(@Valid @RequestBody TranslationRequest request,
                                                           Authentication authentication) {
        try {
            UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);

            // Check rate limit
            if (!rateLimitService.allowRequest(userProfile)) {
                return Mono.just(ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body("Rate limit exceeded"));
            }

            // For real-time translation, we don't check quota on every keystroke
            // We'll just translate and return

            return deepLService.translateTextAsync(request)
                    .map(response -> ResponseEntity.ok(response))
                    .onErrorResume(e -> {
                        log.error("Real-time translation failed", e);
                        return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Translation failed: " + e.getMessage()));
                    });
        } catch (Exception e) {
            log.error("Real-time translation failed", e);
            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage()));
        }
    }

    @PostMapping("/text/api-key")
    public ResponseEntity<?> translateTextWithApiKey(@Valid @RequestBody TranslationRequest request,
                                                       @RequestHeader("X-API-Key") String apiKeyValue) {
        try {
            ApiKey apiKey = apiKeyService.findByKeyValue(apiKeyValue)
                    .orElseThrow(() -> new RuntimeException("Invalid API key"));

            if (!apiKey.getActive()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("API key is inactive");
            }

            UserProfile userProfile = apiKey.getUserProfile();

            // Check quota
            if (!userProfileService.hasRemainingQuota(userProfile, request.getText().length())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Translation quota exceeded");
            }

            // Translate
            TranslationResponse response = deepLService.translateText(request);

            // Update usage
            userProfileService.incrementCharactersUsed(userProfile, response.getCharacterCount());
            apiKeyService.updateLastUsed(apiKey);

            // Log translation
            translationLogService.logTranslation(
                    userProfile,
                    apiKey,
                    request.getSourceLanguage(),
                    request.getTargetLanguage(),
                    response.getCharacterCount(),
                    TranslationLog.TranslationType.TEXT,
                    null,
                    true,
                    null
            );

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("API key translation failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage());
        }
    }
}
