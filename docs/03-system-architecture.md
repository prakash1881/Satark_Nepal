# System Architecture

## 1. Overview

SATARK Nepal is a web application developed using Google AI Studio Build Mode and deployed through Google Cloud Run.

The application combines a user interface, server-side application logic, and Google Gemini for AI-powered suspicious-message analysis.

## 2. Main Components

### Frontend
The frontend provides the interface through which users access the platform, navigate its sections, submit suspicious messages, and view results.

### Backend
The server-side application handles application logic and communication between the frontend and the Gemini API.

### AI Integration
Google Gemini is used to analyse suspicious messages and provide explanations of possible scam indicators.

### Hosting and Deployment
The application is deployed through Google Cloud Run.

### Version Control
GitHub stores the project source code and documentation.

## 3. Application Data Flow

1. A user opens SATARK Nepal.
2. The user submits a suspicious message through the Scam Checker.
3. The application sends the message for server-side processing.
4. The server communicates with the Gemini API.
5. Gemini returns its analysis.
6. The application displays the analysis and suggested safety actions.

## 4. Technology Stack

| Component | Technology |
|---|---|
| Application development | Google AI Studio Build Mode |
| AI analysis | Google Gemini API |
| Hosting | Google Cloud Run |
| Source control | GitHub |
| Frontend | Verify actual framework in source code |
| Backend | Verify actual runtime and implementation |

## 5. Deployment Information

- Cloud Run service: satark-nepal
- Region: asia-southeast1
- Current revision at initial deployment: satark-nepal-00001-m4d
- Traffic allocation at verification: 100% to latest revision
- Live URL: https://satark-nepal.ai.studio

Deployment details may change when a new revision is published.

## 6. Security Considerations

- API credentials should remain server-side.
- Never commit API keys or secrets to GitHub.
- Avoid collecting unnecessary personal information.
- AI-generated analysis should communicate uncertainty.
- User-submitted community reports should be handled responsibly.

## 7. Architecture Limitations

This document describes the high-level architecture. Database services, persistent community storage, authentication, and external verification services should only be listed as implemented when they have actually been configured and tested.
