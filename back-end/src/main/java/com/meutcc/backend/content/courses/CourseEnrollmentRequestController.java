package com.meutcc.backend.content.courses;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CourseEnrollmentRequestController {
    private final CourseEnrollmentRequestService requestService;

    @PostMapping("/student/courses/{courseId}/enrollment-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseEnrollmentRequestDTO requestEnrollment(@PathVariable Long courseId) {
        return requestService.requestEnrollment(courseId);
    }

    @GetMapping("/teacher/courses/{courseId}/enrollment-requests")
    public List<CourseEnrollmentRequestDTO> listPending(@PathVariable Long courseId) {
        return requestService.listPending(courseId);
    }

    @GetMapping("/teacher/enrollment-requests")
    public List<CourseEnrollmentRequestDTO> listForTeacher() {
        return requestService.listForTeacher();
    }

    @PatchMapping("/teacher/enrollment-requests/{requestId}/approve")
    public CourseEnrollmentRequestDTO approve(@PathVariable Long requestId) {
        return requestService.approve(requestId);
    }

    @PatchMapping("/teacher/enrollment-requests/{requestId}/reject")
    public CourseEnrollmentRequestDTO reject(@PathVariable Long requestId) {
        return requestService.reject(requestId);
    }
}