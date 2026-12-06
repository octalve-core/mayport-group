FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && pip check \
    && groupadd --system mayport && useradd --system --gid mayport --home-dir /app mayport
COPY --chown=mayport:mayport . .
USER mayport
EXPOSE 8000
CMD ["gunicorn","--config","gunicorn.conf.py","mayport_backend.wsgi:application"]
