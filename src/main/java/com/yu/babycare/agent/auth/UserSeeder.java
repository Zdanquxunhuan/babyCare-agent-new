package com.yu.babycare.agent.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 首次启动写入演示账号。密码来自 BABYCARE_SEED_PASSWORD，默认 babycare123；
 * 生产部署必须替换，并尽快接入正式身份系统。
 */
@Component
@Order(10)
public class UserSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(UserSeeder.class);

    private final UserRepository users;
    private final String seedPassword;

    public UserSeeder(UserRepository users,
                      @Value("${babycare.auth.seed-password:babycare123}") String seedPassword) {
        this.users = users;
        this.seedPassword = seedPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            if (users.count() > 0) {
                return;
            }
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
            String hash = encoder.encode(seedPassword);

            users.insert("u-admin", "admin", hash, "林晓", "MANAGER", "store-001", "guide-001");
            users.insert("u-guide-2", "guide2", hash, "周敏", "GUIDE", "store-002", "guide-009");
            users.insert("u-guide-1", "guide1", hash, "王倩", "GUIDE", "store-001", "guide-002");

            log.warn("auth: seeded demo users admin / guide1 / guide2; change BABYCARE_SEED_PASSWORD before production");
        } catch (RuntimeException exception) {
            log.error("auth: seeding skipped, database unavailable: {}", exception.getMessage());
        }
    }
}