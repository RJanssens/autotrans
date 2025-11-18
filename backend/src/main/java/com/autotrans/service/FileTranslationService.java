package com.autotrans.service;

import com.autotrans.dto.TranslationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileTranslationService {

    private final DeepLService deepLService;

    public byte[] translatePdfFile(MultipartFile file, String targetLanguage, String sourceLanguage) throws IOException {
        log.info("Translating PDF file: {}", file.getOriginalFilename());

        try (PDDocument document = PDDocument.load(file.getInputStream())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            TranslationRequest request = TranslationRequest.builder()
                    .text(text)
                    .sourceLanguage(sourceLanguage)
                    .targetLanguage(targetLanguage)
                    .build();

            String translatedText = deepLService.translateText(request).getTranslatedText();

            // For simplicity, we'll return the translated text as plain text
            // In a production app, you might want to preserve PDF formatting
            return translatedText.getBytes();
        }
    }

    public byte[] translateWordFile(MultipartFile file, String targetLanguage, String sourceLanguage) throws IOException {
        log.info("Translating Word file: {}", file.getOriginalFilename());

        try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
            StringBuilder fullText = new StringBuilder();

            for (XWPFParagraph paragraph : document.getParagraphs()) {
                fullText.append(paragraph.getText()).append("\n");
            }

            TranslationRequest request = TranslationRequest.builder()
                    .text(fullText.toString())
                    .sourceLanguage(sourceLanguage)
                    .targetLanguage(targetLanguage)
                    .build();

            String translatedText = deepLService.translateText(request).getTranslatedText();

            // Create new document with translated text
            XWPFDocument translatedDoc = new XWPFDocument();
            String[] paragraphs = translatedText.split("\n");
            for (String para : paragraphs) {
                translatedDoc.createParagraph().createRun().setText(para);
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            translatedDoc.write(outputStream);
            translatedDoc.close();

            return outputStream.toByteArray();
        }
    }

    public byte[] translateExcelFile(MultipartFile file, String targetLanguage, String sourceLanguage) throws IOException {
        log.info("Translating Excel file: {}", file.getOriginalFilename());

        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            for (Sheet sheet : workbook) {
                for (Row row : sheet) {
                    for (Cell cell : row) {
                        if (cell.getCellType() == CellType.STRING) {
                            String originalText = cell.getStringCellValue();
                            if (originalText != null && !originalText.trim().isEmpty()) {
                                TranslationRequest request = TranslationRequest.builder()
                                        .text(originalText)
                                        .sourceLanguage(sourceLanguage)
                                        .targetLanguage(targetLanguage)
                                        .build();

                                try {
                                    String translatedText = deepLService.translateText(request).getTranslatedText();
                                    cell.setCellValue(translatedText);
                                } catch (Exception e) {
                                    log.warn("Failed to translate cell: {}", originalText, e);
                                }
                            }
                        }
                    }
                }
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    public int extractTextLength(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename();
        if (filename == null) {
            return 0;
        }

        if (filename.toLowerCase().endsWith(".pdf")) {
            try (PDDocument document = PDDocument.load(file.getInputStream())) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(document).length();
            }
        } else if (filename.toLowerCase().endsWith(".docx")) {
            try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
                StringBuilder text = new StringBuilder();
                for (XWPFParagraph paragraph : document.getParagraphs()) {
                    text.append(paragraph.getText());
                }
                return text.length();
            }
        } else if (filename.toLowerCase().endsWith(".xlsx") || filename.toLowerCase().endsWith(".xls")) {
            try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
                int totalLength = 0;
                for (Sheet sheet : workbook) {
                    for (Row row : sheet) {
                        for (Cell cell : row) {
                            if (cell.getCellType() == CellType.STRING) {
                                totalLength += cell.getStringCellValue().length();
                            }
                        }
                    }
                }
                return totalLength;
            }
        }

        return 0;
    }
}
