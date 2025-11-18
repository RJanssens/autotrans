package com.autotrans.service;

import com.autotrans.entity.UserProfile;
import com.autotrans.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    @Value("${autotrans.default-translation-limit}")
    private Long defaultTranslationLimit;

    @Transactional
    public UserProfile getOrCreateUserProfile(Authentication authentication) {
        Jwt jwt = (Jwt) authentication.getPrincipal();
        String keycloakUserId = jwt.getSubject();
        String username = jwt.getClaim("preferred_username");
        String email = jwt.getClaim("email");

        return userProfileRepository.findByKeycloakUserId(keycloakUserId)
                .orElseGet(() -> {
                    log.info("Creating new user profile for: {}", username);
                    UserProfile newProfile = UserProfile.builder()
                            .keycloakUserId(keycloakUserId)
                            .username(username)
                            .email(email)
                            .translationLimit(defaultTranslationLimit)
                            .charactersUsed(0L)
                            .build();
                    return userProfileRepository.save(newProfile);
                });
    }

    public UserProfile getUserProfile(Long id) {
        return userProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User profile not found"));
    }

    public List<UserProfile> getAllUserProfiles() {
        return userProfileRepository.findAll();
    }

    @Transactional
    public UserProfile updateTranslationLimit(Long userId, Long newLimit) {
        UserProfile profile = getUserProfile(userId);
        profile.setTranslationLimit(newLimit);
        return userProfileRepository.save(profile);
    }

    @Transactional
    public void incrementCharactersUsed(UserProfile userProfile, int characterCount) {
        userProfile.setCharactersUsed(userProfile.getCharactersUsed() + characterCount);
        userProfileRepository.save(userProfile);
    }

    public boolean hasRemainingQuota(UserProfile userProfile, int characterCount) {
        return (userProfile.getCharactersUsed() + characterCount) <= userProfile.getTranslationLimit();
    }
}
