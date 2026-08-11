FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN python dataseeder.py

EXPOSE 3000

CMD ["python", "main.py"]
