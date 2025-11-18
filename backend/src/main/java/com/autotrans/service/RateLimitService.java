package com.autotrans.service;

import com.autotrans.entity.UserProfile;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitService {

    private final Map<Long, Bucket> buckets = new ConcurrentHashMap<>();

    public boolean allowRequest(UserProfile userProfile) {
        Bucket bucket = buckets.computeIfAbsent(userProfile.getId(), k -> createBucket());
        return bucket.tryConsume(1);
    }

    private Bucket createBucket() {
        // Allow 60 requests per minute
        Bandwidth limit = Bandwidth.classic(60, Refill.intervally(60, Duration.ofMinutes(1)));
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }
}
