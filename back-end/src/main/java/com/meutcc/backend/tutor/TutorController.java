package com.meutcc.backend.tutor;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student/tutor")
@RequiredArgsConstructor
public class TutorController {

    private final TutorService tutorService;

    @PostMapping("/chat")
    @ResponseStatus(HttpStatus.OK)
    public TutorResponse chat(@Valid @RequestBody TutorRequest request) {
        return tutorService.chat(request);
    }
}
