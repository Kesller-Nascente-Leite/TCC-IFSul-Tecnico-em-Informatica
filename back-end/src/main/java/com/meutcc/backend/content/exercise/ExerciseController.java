package com.meutcc.backend.content.exercise;

import com.meutcc.backend.content.attempt.AttemptResponseDTO;
import com.meutcc.backend.content.attempt.StartAttemptDTO;
import com.meutcc.backend.content.answer.AnswerResponseDTO;
import com.meutcc.backend.content.answer.SubmitAnswerDTO;
import com.meutcc.backend.content.exercise.dtos.CreateExerciseDTO;
import com.meutcc.backend.content.exercise.dtos.ExerciseStatisticsDTO;
import com.meutcc.backend.content.exercise.dtos.UpdateExerciseDTO;
import com.meutcc.backend.content.question.dtos.ManualGradeDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ExerciseController {

    private final ExerciseService exerciseService;

    @GetMapping("/teacher/exercises/lesson/{lessonId}")
    @ResponseStatus(HttpStatus.OK)
    public List<ExerciseResponseDTO> getAllExercisesForTeacher(@PathVariable("lessonId") Long lessonId) {
        return exerciseService.getAllExercises(lessonId);
    }

    @GetMapping("/student/exercises/lesson/{lessonId}")
    @ResponseStatus(HttpStatus.OK)
    public List<ExerciseResponseDTO> getAllExercisesForStudent(@PathVariable("lessonId") Long lessonId) {
        return exerciseService.getAllExercises(lessonId);
    }

    @GetMapping("/teacher/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.OK)
    public ExerciseResponseDTO getExerciseByIdForTeacher(
            @PathVariable("exerciseId") Long exerciseId,
            @RequestParam(value = "includeQuestions", defaultValue = "false") Boolean includeQuestions) {
        return exerciseService.getById(exerciseId, includeQuestions);
    }

    @GetMapping("/student/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.OK)
    public ExerciseResponseDTO getExerciseByIdForStudent(
            @PathVariable("exerciseId") Long exerciseId,
            @RequestParam(value = "includeQuestions", defaultValue = "false") Boolean includeQuestions) {
        return exerciseService.getById(exerciseId, includeQuestions);
    }

    @PostMapping("/teacher/exercises/create")
    @ResponseStatus(HttpStatus.CREATED)
    public void createExerciseAndQuestions(@RequestBody @Valid CreateExerciseDTO createExerciseDTO) {
        exerciseService.createExercise(createExerciseDTO);
    }

    @PutMapping("/teacher/exercises/{exerciseId}")
    public void update(@PathVariable("exerciseId") Long exerciseId, @RequestBody @Valid UpdateExerciseDTO updateExerciseDTO) {
        exerciseService.updateExercise(exerciseId, updateExerciseDTO);
    }

    @DeleteMapping("/teacher/exercises/{exerciseId}")
    public void deleteExercises(@PathVariable("exerciseId") Long exerciseId) {
        exerciseService.delete(exerciseId);
    }

    @GetMapping("/teacher/exercises/{exerciseId}/statistics")
    public ExerciseStatisticsDTO getStatistics(@PathVariable("exerciseId") Long exerciseId) {
        return exerciseService.getStatistics(exerciseId);
    }

    @GetMapping("/teacher/exercises/{exerciseId}/attempts")
    public List<AttemptResponseDTO> listAttemptsForTeacher(@PathVariable("exerciseId") Long exerciseId) {
        return exerciseService.listAttempts(exerciseId);
    }

    @PostMapping("/teacher/exercises/answers/{answerId}/grade")
    public AnswerResponseDTO gradeAnswer(
            @PathVariable("answerId") Long answerId,
            @RequestBody @Valid ManualGradeDTO gradeDTO) {
        return exerciseService.gradeAnswer(answerId, gradeDTO);
    }

    @GetMapping("/student/exercises/{exerciseId}/attempts")
    public List<AttemptResponseDTO> listAttemptsForStudent(@PathVariable("exerciseId") Long exerciseId) {
        return exerciseService.listAttemptsForStudent(exerciseId);
    }

    @PostMapping("/student/exercises/{exerciseId}/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptResponseDTO startAttempt(
            @PathVariable("exerciseId") Long exerciseId,
            @RequestBody @Valid StartAttemptDTO startAttemptDTO) {
        return exerciseService.startAttempt(exerciseId, startAttemptDTO);
    }

    @GetMapping("/student/exercises/attempts/{attemptId}")
    public AttemptResponseDTO getAttempt(@PathVariable("attemptId") Long attemptId) {
        return exerciseService.getAttempt(attemptId);
    }

    @PostMapping("/student/exercises/attempts/{attemptId}/answers")
    public AnswerResponseDTO submitAnswer(
            @PathVariable("attemptId") Long attemptId,
            @RequestBody @Valid SubmitAnswerDTO submitAnswerDTO) {
        if (!attemptId.equals(submitAnswerDTO.attemptId())) {
            throw new IllegalArgumentException("O ID da tentativa nao corresponde a URL");
        }
        return exerciseService.submitAnswer(submitAnswerDTO);
    }

    @PostMapping("/student/exercises/attempts/{attemptId}/submit")
    public AttemptResponseDTO submitAttempt(@PathVariable("attemptId") Long attemptId) {
        return exerciseService.submitAttempt(attemptId);
    }
}
