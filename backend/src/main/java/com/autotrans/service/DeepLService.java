package com.autotrans.service;

import com.autotrans.dto.TranslationRequest;
import com.autotrans.dto.TranslationResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class DeepLService {

    private final WebClient webClient;

    public DeepLService(@Value("${deepl.api-url}") String apiUrl,
                        @Value("${deepl.api-key}") String apiKey) {
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "DeepL-Auth-Key " + apiKey)
                .build();
    }

    public TranslationResponse translateText(TranslationRequest request) {
        log.info("Translating text from {} to {}", request.getSourceLanguage(), request.getTargetLanguage());

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("text", request.getText());
        formData.add("target_lang", request.getTargetLanguage().toUpperCase());

        if (request.getSourceLanguage() != null && !request.getSourceLanguage().isEmpty()) {
            formData.add("source_lang", request.getSourceLanguage().toUpperCase());
        }

        try {
            Map<String, Object> response = webClient.post()
                    .uri("/translate")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromFormData(formData))
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && response.containsKey("translations")) {
                @SuppressWarnings("unchecked")
                List<Map<String, String>> translations = (List<Map<String, String>>) response.get("translations");

                if (!translations.isEmpty()) {
                    String translatedText = translations.get(0).get("text");
                    String detectedSourceLang = translations.get(0).get("detected_source_language");

                    return TranslationResponse.builder()
                            .translatedText(translatedText)
                            .detectedSourceLanguage(detectedSourceLang)
                            .characterCount(request.getText().length())
                            .build();
                }
            }

            throw new RuntimeException("No translation received from DeepL API");
        } catch (Exception e) {
            log.error("Error translating text: {}", e.getMessage(), e);
            throw new RuntimeException("Translation failed: " + e.getMessage(), e);
        }
    }

    public Mono<TranslationResponse> translateTextAsync(TranslationRequest request) {
        log.info("Async translating text from {} to {}", request.getSourceLanguage(), request.getTargetLanguage());

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("text", request.getText());
        formData.add("target_lang", request.getTargetLanguage().toUpperCase());

        if (request.getSourceLanguage() != null && !request.getSourceLanguage().isEmpty()) {
            formData.add("source_lang", request.getSourceLanguage().toUpperCase());
        }

        return webClient.post()
                .uri("/translate")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(Map.class)
                .map(response -> {
                    @SuppressWarnings("unchecked")
                    List<Map<String, String>> translations = (List<Map<String, String>>) response.get("translations");

                    if (translations != null && !translations.isEmpty()) {
                        String translatedText = translations.get(0).get("text");
                        String detectedSourceLang = translations.get(0).get("detected_source_language");

                        return TranslationResponse.builder()
                                .translatedText(translatedText)
                                .detectedSourceLanguage(detectedSourceLang)
                                .characterCount(request.getText().length())
                                .build();
                    }

                    throw new RuntimeException("No translation received from DeepL API");
                })
                .onErrorMap(e -> {
                    log.error("Error translating text: {}", e.getMessage(), e);
                    return new RuntimeException("Translation failed: " + e.getMessage(), e);
                });
    }
}
