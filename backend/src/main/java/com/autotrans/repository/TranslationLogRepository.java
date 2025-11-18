package com.autotrans.repository;

import com.autotrans.entity.TranslationLog;
import com.autotrans.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TranslationLogRepository extends JpaRepository<TranslationLog, Long> {

    List<TranslationLog> findByUserProfile(UserProfile userProfile);

    List<TranslationLog> findByUserProfileOrderByTimestampDesc(UserProfile userProfile);

    @Query("SELECT SUM(t.characterCount) FROM TranslationLog t WHERE t.userProfile = :userProfile AND t.successful = true")
    Long sumCharactersByUserProfile(UserProfile userProfile);

    @Query("SELECT t FROM TranslationLog t WHERE t.timestamp BETWEEN :startDate AND :endDate ORDER BY t.timestamp DESC")
    List<TranslationLog> findByTimestampBetween(LocalDateTime startDate, LocalDateTime endDate);

    @Query("SELECT t FROM TranslationLog t WHERE t.userProfile = :userProfile AND t.timestamp BETWEEN :startDate AND :endDate ORDER BY t.timestamp DESC")
    List<TranslationLog> findByUserProfileAndTimestampBetween(UserProfile userProfile, LocalDateTime startDate, LocalDateTime endDate);
}
