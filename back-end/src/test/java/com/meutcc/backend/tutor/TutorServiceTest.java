package com.meutcc.backend.tutor;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TutorServiceTest {

    private final TutorService tutorService = new TutorService(new ObjectMapper());

    @Test
    void includesRecentConversationMessagesBeforeTheCurrentQuestion() {
        TutorRequest request = new TutorRequest(
                "E agora?",
                List.of(
                        new TutorChatMessage(TutorMessageRole.STUDENT, "O que é uma variável?"),
                        new TutorChatMessage(TutorMessageRole.TUTOR, "É um espaço nomeado para guardar um valor.")
                )
        );

        List<Map<String, String>> messages = tutorService.buildMessages(request);

        assertEquals("system", messages.get(0).get("role"));
        assertEquals("user", messages.get(1).get("role"));
        assertEquals("O que é uma variável?", messages.get(1).get("content"));
        assertEquals("assistant", messages.get(2).get("role"));
        assertEquals("É um espaço nomeado para guardar um valor.", messages.get(2).get("content"));
        assertEquals("user", messages.get(3).get("role"));
        assertEquals("E agora?", messages.get(3).get("content"));
    }

    @Test
    void acceptsRequestsWithoutConversationHistory() {
        List<Map<String, String>> messages = tutorService.buildMessages(
                new TutorRequest("Explique frações.", null)
        );

        assertEquals(2, messages.size());
        assertEquals("system", messages.get(0).get("role"));
        assertEquals("Explique frações.", messages.get(1).get("content"));
    }
}
