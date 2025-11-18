package com.autotrans.repository;

import com.autotrans.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByKeycloakUserId(String keycloakUserId);
    Optional<UserProfile> findByUsername(String username);
}
