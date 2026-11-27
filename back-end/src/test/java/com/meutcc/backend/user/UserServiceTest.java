package com.meutcc.backend.user;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.doReturn;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Nested
    class getAllUsers {
        @Test
        @DisplayName("Should return all users success")
        void shouldReturnAllUsers() {
            //Arrange
            var users = new User();
            doReturn(List.of(users)).when(userRepository).findAll();
            // -> não preciso criar nd, caso precise, eu deveria criar os inputs aq
            //Act
            var output = userService.getAll();
            //Assert
            assertNotNull(output);
            assertEquals(1, output.size());
            assertEquals(users, output.getFirst());

        }
    }

}