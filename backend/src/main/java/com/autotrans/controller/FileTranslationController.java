package com.autotrans.controller;

import com.autotrans.entity.TranslationLog;
import com.autotrans.entity.UserProfile;
import com.autotrans.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/translate/file")
@RequiredArgsConstructor
@Slf4j
public class FileTranslationController {

    private final FileTranslationService fileTranslationService;
    private final UserProfileService userProfileService;
    private final TranslationLogService translationLogService;
    private final RateLimitService rateLimitService;

    @PostMapping(value = "/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> translatePdf(@RequestParam("file") MultipartFile file,
                                           @RequestParam("targetLanguage") String targetLanguage,
                                           @RequestParam(value = "sourceLanguage", required = false) String sourceLanguage,
                                           Authentication authentication) {
        try {
            UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);

            if (!rateLimitService.allowRequest(userProfile)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body("Rate limit exceeded");
            }

            int textLength = fileTranslationService.extractTextLength(file);

            if (!userProfileService.hasRemainingQuota(userProfile, textLength)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Translation quota exceeded");
            }

            byte[] translatedFile = fileTranslationService.translatePdfFile(file, targetLanguage, sourceLanguage);

            userProfileService.incrementCharactersUsed(userProfile, textLength);

            translationLogService.logTranslation(
                    userProfile, null, sourceLanguage, targetLanguage,
                    textLength, TranslationLog.TranslationType.FILE_PDF,
                    file.getOriginalFilename(), true, null
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.TEXT_PLAIN);
            headers.setContentDispositionFormData("attachment", "translated_" + file.getOriginalFilename() + ".txt");

            return new ResponseEntity<>(translatedFile, headers, HttpStatus.OK);
        } catch (Exception e) {
            log.error("PDF translation failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage());
        }
    }

    @PostMapping(value = "/word", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> translateWord(@RequestParam("file") MultipartFile file,
                                            @RequestParam("targetLanguage") String targetLanguage,
                                            @RequestParam(value = "sourceLanguage", required = false) String sourceLanguage,
                                            Authentication authentication) {
        try {
            UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);

            if (!rateLimitService.allowRequest(userProfile)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body("Rate limit exceeded");
            }

            int textLength = fileTranslationService.extractTextLength(file);

            if (!userProfileService.hasRemainingQuota(userProfile, textLength)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Translation quota exceeded");
            }

            byte[] translatedFile = fileTranslationService.translateWordFile(file, targetLanguage, sourceLanguage);

            userProfileService.incrementCharactersUsed(userProfile, textLength);

            translationLogService.logTranslation(
                    userProfile, null, sourceLanguage, targetLanguage,
                    textLength, TranslationLog.TranslationType.FILE_WORD,
                    file.getOriginalFilename(), true, null
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "translated_" + file.getOriginalFilename());

            return new ResponseEntity<>(translatedFile, headers, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Word translation failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage());
        }
    }

    @PostMapping(value = "/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> translateExcel(@RequestParam("file") MultipartFile file,
                                             @RequestParam("targetLanguage") String targetLanguage,
                                             @RequestParam(value = "sourceLanguage", required = false) String sourceLanguage,
                                             Authentication authentication) {
        try {
            UserProfile userProfile = userProfileService.getOrCreateUserProfile(authentication);

            if (!rateLimitService.allowRequest(userProfile)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body("Rate limit exceeded");
            }

            int textLength = fileTranslationService.extractTextLength(file);

            if (!userProfileService.hasRemainingQuota(userProfile, textLength)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Translation quota exceeded");
            }

            byte[] translatedFile = fileTranslationService.translateExcelFile(file, targetLanguage, sourceLanguage);

            userProfileService.incrementCharactersUsed(userProfile, textLength);

            translationLogService.logTranslation(
                    userProfile, null, sourceLanguage, targetLanguage,
                    textLength, TranslationLog.TranslationType.FILE_EXCEL,
                    file.getOriginalFilename(), true, null
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "translated_" + file.getOriginalFilename());

            return new ResponseEntity<>(translatedFile, headers, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Excel translation failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Translation failed: " + e.getMessage());
        }
    }
}
