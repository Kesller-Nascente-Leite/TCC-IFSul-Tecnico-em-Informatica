package com.meutcc.backend.user.auth.service;

import com.meutcc.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
@RequiredArgsConstructor
public class EmailVerificationService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.mail.from:}")
    private String from;

    public String generateCode() {
        return String.valueOf(100000 + RANDOM.nextInt(900000));
    }

    public void sendVerificationCode(User user, String code) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || from.isBlank()) {
            throw new IllegalStateException("Servico de email nao configurado. Defina spring.mail.* e app.mail.from.");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(user.getEmail());
        message.setSubject("Confirme seu cadastro no Estuda Facil");
        message.setText("Ola, " + user.getFullName() + "!\n\n"
                + "Seu codigo de confirmacao e: " + code + "\n"
                + "Ele expira em 10 minutos.\n\n"
                + "Se voce nao solicitou este cadastro, ignore este email.");
        mailSender.send(message);
    }

    public void sendPasswordResetCode(User user, String code) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || from.isBlank()) {
            throw new IllegalStateException("Servico de email nao configurado. Defina spring.mail.* e app.mail.from.");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(user.getEmail());
        message.setSubject("Atualizacao de senha - Estuda Facil");
        message.setText("Ola, " + user.getFullName() + "!\n\n"
                + "Seu codigo para atualizar a senha e: " + code + "\n"
                + "Ele expira em 10 minutos.\n\n"
                + "Se voce nao solicitou esta alteracao, ignore este email.");
        mailSender.send(message);
    }
}