FROM nginx:1.29-alpine
COPY index.html speaker-notes.html narration.json speaker-notes.md /usr/share/nginx/html/
EXPOSE 80
