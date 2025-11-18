package com.autotrans.repository;

import com.autotrans.entity.ApiKey;
import com.autotrans.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {
    Optional<ApiKey> findByKeyValue(String keyValue);
    List<ApiKey> findByUserProfile(UserProfile userProfile);
    List<ApiKey> findByUserProfileAndActive(UserProfile userProfile, Boolean active);
}
