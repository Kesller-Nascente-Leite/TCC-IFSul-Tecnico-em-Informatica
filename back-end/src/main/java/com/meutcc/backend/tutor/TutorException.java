package com.meutcc.backend.tutor;

import org.springframework.http.HttpStatus;

public class TutorException extends RuntimeException {
    private final HttpStatus status;

    public TutorException(HttpStatus status, String message, Throwable cause) {
        super(message, cause);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
