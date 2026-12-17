FROM python:3.12-slim AS build
WORKDIR /backend
COPY requirements.txt .
RUN pip install -r requirements.txt 
COPY . .

FROM python:3.12-slim
WORKDIR /backend
COPY --from=build /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=build /usr/local/bin /usr/local/bin
COPY --from=build /backend /backend

EXPOSE 5000
CMD ["gunicorn", "-w", "1", "--threads", "4", "-b", "0.0.0.0:5000", "app:app"]