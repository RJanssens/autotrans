package com.autotrans.controller;

import com.autotrans.dto.UsageStatistics;
import com.autotrans.entity.UserProfile;
import com.autotrans.service.TranslationLogService;
import com.autotrans.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('admin')")
public class AdminController {

    private final UserProfileService userProfileService;
    private final TranslationLogService translationLogService;

    @GetMapping("/users")
    public ResponseEntity<List<UserProfile>> getAllUsers() {
        return ResponseEntity.ok(userProfileService.getAllUserProfiles());
    }

    @GetMapping("/statistics")
    public ResponseEntity<List<UsageStatistics>> getAllStatistics() {
        return ResponseEntity.ok(translationLogService.getAllUsageStatistics());
    }

    @GetMapping("/statistics/{userId}")
    public ResponseEntity<UsageStatistics> getUserStatistics(@PathVariable Long userId) {
        UserProfile userProfile = userProfileService.getUserProfile(userId);
        return ResponseEntity.ok(translationLogService.getUserStatistics(userProfile));
    }

    @PutMapping("/users/{userId}/limit")
    public ResponseEntity<UserProfile> updateUserLimit(@PathVariable Long userId,
                                                         @RequestParam Long newLimit) {
        UserProfile updated = userProfileService.updateTranslationLimit(userId, newLimit);
        return ResponseEntity.ok(updated);
    }
}
