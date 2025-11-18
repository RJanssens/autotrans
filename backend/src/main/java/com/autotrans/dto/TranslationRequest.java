package com.autotrans.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TranslationRequest {

    @NotBlank(message = "Text is required")
    private String text;

    private String sourceLanguage;

    @NotBlank(message = "Target language is required")
    private String targetLanguage;
}
