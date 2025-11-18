package com.autotrans;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AutoTransApplication {
    public static void main(String[] args) {
        SpringApplication.run(AutoTransApplication.class, args);
    }
}
