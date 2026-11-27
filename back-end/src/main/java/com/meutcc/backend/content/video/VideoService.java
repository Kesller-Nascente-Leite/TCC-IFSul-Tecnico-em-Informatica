package com.meutcc.backend.content.video;

import com.meutcc.backend.content.lesson.Lesson;
import com.meutcc.backend.content.lesson.LessonException;
import com.meutcc.backend.content.lesson.LessonRepository;
import com.meutcc.backend.user.security.SecurityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final LessonRepository lessonRepository;
    private final VideoMapper videoMapper;
    private final SecurityService securityService;

    private static final long MAX_VIDEO_SIZE = 900 * 1024 * 1024; // 900MB
    private static final String VIDEO_URL_PREFIX = "/uploads/videos/";

    @Value("${app.uploads.videos-dir:uploads/videos}")
    private String videosDirectory;

    @Transactional
    public VideoDTO uploadVideo(Long lessonId, String title, MultipartFile file) throws IOException {
        // Validar tamanho do arquivo
        if (file.getSize() > MAX_VIDEO_SIZE) {
            throw new LessonException("Arquivo muito grande. Tamanho máximo: 900MB");
        }

        // Validar tipo de arquivo
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("video/")) {
            throw new LessonException("Apenas arquivos de vídeo são permitidos");
        }

        // Buscar aula e validar permissão
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new LessonException("Aula não encontrada"));

        securityService.validateCourseOwner(lesson.getModule().getCourse().getId());

        Path baseDir = resolveVideosDirectory().toAbsolutePath().normalize();

        Files.createDirectories(baseDir);
        String originalFilename = sanitizeFilename(file.getOriginalFilename());
        String storedFilename = buildStoredFilename(originalFilename);

        Path targetPath = baseDir.resolve(storedFilename).normalize();

        if (!targetPath.startsWith(baseDir)) {
            throw new SecurityException("Nome de arquivo inválido");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
        }
        Video video = Video.builder()
                .title(title)
                .url(VIDEO_URL_PREFIX + storedFilename)
                .fileName(originalFilename)
                .mimeType(contentType)
                .storageType(VideoStorageType.FILE_SYSTEM)
                .lesson(lesson)
                .build();

        try {
            Video saved = videoRepository.save(video);
            return videoMapper.toDTO(saved);
        } catch (RuntimeException exception) {
            deleteFileIfExists(targetPath);
            throw exception;
        }
    }

    @Transactional
    public VideoDTO addVideoUrl(Long lessonId, String title, String url) {

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new LessonException("Aula não encontrada"));

        securityService.validateCourseOwner(lesson.getModule().getCourse().getId());

        Video video = Video.builder()
                .title(title)
                .url(url)
                .storageType(VideoStorageType.URL)
                .lesson(lesson)
                .build();

        Video saved = videoRepository.save(video);

        return videoMapper.toDTO(saved);
    }

    @Transactional(readOnly = true)
    public VideoDTO getById(Long videoId) {

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new LessonException("Vídeo não encontrado com ID: " + videoId));
        //arrumar
        /*
        securityService.validateCourseOwner(
                video.getLesson().getModule().getCourse().getId()
        );
         */

        return videoMapper.toDTO(video);
    }

    @Transactional(readOnly = true)
    public VideoDownloadDTO downloadVideo(Long videoId) {

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new LessonException("Vídeo não encontrado com ID: " + videoId));

        securityService.validateCourseOwner(
                video.getLesson().getModule().getCourse().getId()
        );

        if (video.getStorageType() != VideoStorageType.DATABASE) {
            throw new LessonException("Este vídeo está disponível pela URL: " + video.getUrl());
        }

        if (video.getDataBlob() == null || video.getDataBlob().length == 0) {
            throw new LessonException("Dados do vídeo não encontrados");
        }

        return new VideoDownloadDTO(
                video.getTitle(),
                video.getDataBlob(),
                "video/mp4"
        );
    }

    @Transactional(readOnly = true)
    public List<VideoDTO> listVideosByLesson(Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new LessonException("Aula não encontrada"));

        //Arrumar
        //securityService.validateCourseOwner(lesson.getModule().getCourse().getId());

        return videoRepository.findByLessonId(lessonId)
                .stream()
                .map(videoMapper::toDTO)
                .toList();
    }

    @Transactional
    public void deleteVideo(Long videoId) {

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new LessonException("Vídeo não encontrado"));

        securityService.validateCourseOwner(
                video.getLesson().getModule().getCourse().getId()
        );

        Path storedFile = resolveStoredFile(video);
        videoRepository.delete(video);
        deleteFileIfExists(storedFile);
    }

    private Path resolveVideosDirectory() {
        return Paths.get(videosDirectory).toAbsolutePath().normalize();
    }

    private String sanitizeFilename(String filename) {
        String cleanedFilename = StringUtils.cleanPath(filename == null ? "video.mp4" : filename);
        cleanedFilename = cleanedFilename.replace("\\", "/");
        int lastSeparator = cleanedFilename.lastIndexOf('/');
        if (lastSeparator >= 0) {
            cleanedFilename = cleanedFilename.substring(lastSeparator + 1);
        }
        return cleanedFilename.isBlank() ? "video.mp4" : cleanedFilename;
    }

    private String buildStoredFilename(String originalFilename) {
        String extension = "";
        int extensionStart = originalFilename.lastIndexOf('.');
        if (extensionStart >= 0 && extensionStart < originalFilename.length() - 1) {
            extension = originalFilename.substring(extensionStart).toLowerCase();
        }
        return UUID.randomUUID() + extension;
    }

    private Path resolveStoredFile(Video video) {
        if (video.getStorageType() != VideoStorageType.FILE_SYSTEM || video.getUrl() == null) {
            return null;
        }

        String filename = video.getUrl().substring(video.getUrl().lastIndexOf('/') + 1);
        Path storageDirectory = resolveVideosDirectory();
        Path targetPath = storageDirectory.resolve(filename).normalize();
        return targetPath.startsWith(storageDirectory) ? targetPath : null;
    }

    private void deleteFileIfExists(Path path) {
        if (path == null) {
            return;
        }

        try {
            Files.deleteIfExists(path);
        } catch (IOException exception) {
            log.warn("Não foi possível remover o arquivo de vídeo {}", path, exception);
        }
    }
}
