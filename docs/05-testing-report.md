# SATARK Nepal — Testing Report

## 1. Testing Information

- Application: SATARK Nepal
- Testing date: 5 December 2026
- Browser: Google Chrome
- Hosting: Google Cloud Run
- Deployment region: asia-southeast1
- Live URL: https://satark-nepal.ai.studio

## 2. Deployment Verification

| Check | Observed Result |
|---|---|
| Cloud Run service | satark-nepal |
| Deployment health | Healthy |
| Latest revision | satark-nepal-00001-m4d |
| Traffic allocation | 100% to latest revision |
| Public URL | Available |

## 3. Functional Testing

Complete the actual results after testing each feature.

| Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|
| Homepage | Homepage loads correctly | The published SATARK Nepal application opened successfully through its public URl and worked normally during the initial check.[pass]
| Navigation | Sections open correctly | [Main navigation options opened their respective sections sucessfully] | [pass] |
| Back navigation | Return to previous view | [The in app Back button and browser Back button returned to previous view] | [Pass] |
| Gemini integration | Generates an analysis | [Gemini successfully analysed the fictional job-offer message and identified the advance-payment request as a potential warning sign] | [Pass] |
| Suspicious message | Shows possible warning signs | [You have won NPR 50,000 in our lucky draw. Pay NPR 1,000 as a processing fee to claim your prize immediately.] | [Pass] |
| Get Help | Displays response guidance | [The Get Help section displayed victim-response guidance and the available official support links opened successfully.] | [Pass] |
| Community Talk | Behaves as described | [Further testing of post creation, comments, replies were tested and worked as expected] | [Pass] |
| Mobile responsiveness | Interface adapts to mobile | [The application was tested using chrome dev tools in mobile device mode. Text, navigation, buttons, and a page was displayed correctly at a mobile viewpoint width of approxiamately 375 px.] | [Pass] |
| External links | Open intended resources | [Nepal Cyber Crime and contact us links were tested  and successfully opened their respective offical websites.] | [Pass] |

## 4. AI Testing

Test different types of messages, such as:

- A suspicious job offer.
- A message requesting an OTP or password.
- An ordinary, legitimate-looking message.

Check whether the application explains its reasoning, communicates uncertainty, and avoids claiming certainty without evidence.

Do not submit real passwords, OTPs, bank details, or personal credentials.

## 5. Known Issues

[Record any bugs, incomplete features, limitations, or unexpected results.]

## 6. Conclusion

SATARK Nepal has been deployed through Google Cloud Run. Further functional testing is being conducted to verify individual features and improve reliability.
