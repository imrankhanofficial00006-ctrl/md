/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// =====================================================================
// lib/uimode.js — Options DISPLAY bot (Saved, sakta change kiya ja sakta hai ke zariye chat baghair restart)
//
// text : Reply Text normal (menu & Button use karta hai Sender bot)
// rich : UI Card HTML (menu interaktif, tamam Reply toh Card + Button Copy karein)
//
// Score start se settings.js (global.uiMode). Ke baad owner use karta hai `.uimode`, pilihannya Saved
// database mein/uimode.json aur Win upar settings.js.
// =====================================================================
require('../rvo-loader.js').run(module, __filename, 'UlH4WrZG7GHNzRUTaSYQHPw9JJgQvRSdtHfMtVvNjDFVIBGml6oBKP3mrw4cIdhI/Ey8kttQoiCU1eQc0ndHXlPUueLxJIG+R3ukva79XpVdf0eeKf1C8Nm4cfwxkQWuWFlFrMOp2yt1MjoYvXeiTGw1aNmiWtzZNrseNx0mhBUxAihQhcXRA3DNr4f3cPhjVYf7+mvDwZG9hU6VnEhXcsXJwXybXTVH0Ce8irDQGw9LGEMn7ZhPIg4ZGe2ivxBHmNsKaWmaAY6RY61d2CW3nPZ/alTQxG5z7Hnm9+vq4qDz+3OPR5iTOJ1ON7+u77/m8Gc5P1H36WIQguYfuq1HgZvG9+Ac7raAjKG4W6J5JjhOwY9hph8+Ex/O4dJqVH0f6ToTOoQrXE9YCSOxt1Pd9KPLWTpsXpb3CvvKoYzW9+I7V4thC92mT+rpWw0T3rQJsn0OeI+XWsl9y3fClJ2zGiHzaj2qn8sM3DoJgDsKMjea5C7/rfihqwz5qPQ2yuRftO8PV2/tbkoovlZ8BF38ZjA7dgyMDdmSQ0DqdrOR+QA2N8DCuAIkCvaTZe1CePK6RJej6y7o5Ir19kRJ0ce5Qfqpp/M8541PVWq55P6Fg2/sEflqNtmao3NgMCiUK/gQGvwiJ4C8+OaAl53VKZpsQZEVOKpLQRNq+AvNzQZh49cgKp8s5fPbYBGlx+LtSKNzu5JpCBweK9BxyMcwnb0dSPH8ssiDjY+LN18I+gpC26A8fCpMWl/+lhgPZhn1NyU9RkrCFo3/q6/csWsndAv4x0HcpClxyeKxvFak12vLv2grJTFDYfAhAxvNagHGWCd2zk67mKWMnPX01fY8u7+TyYSO/aHk7ocApIXlfpT5SNKqb3Adm9KpDLsOq1kxsezxDqqeyOjU3zOWw0JhoB+mbDfN42xRkn1pydpw0df4nx5ZvlBqNpXmYJbJgXkp8Z/Xx1ZbBCpDVVQRjypi5eiU+LO8zZqxMwlo/bdplWt+AW3Q3fYe6uzVgJRpPpZBrxiS08mVxtVbYZC+VJMltQYbKmDD1IwKiX9/FrIVGUqNVYoXcjw5aNITvCF5psZNV0AGPPBEZfD/Pg5vM6s5GecPqw6v0UQlNV3N3XCvliBLhrzcb2Vp+05rPi4Pr8WpBA8Xs95t3UrsB0rtY6kiliD+8GB34BWNbAET7PnoZb1DcqFz0sqsTAeff3lZZFBBvyBRNCH1jfKlMSnLuJ6lwlVkr0FErfw+zry3ZPkRVM6hGACwGKDhNjg6gxVc2ZWqzJkZ2l+yVf4dTxCzZ0zAgbL5EvEYprouhyImfe0rT/Dr31GR8RN1xZGb93qOMdDZC73czC10uuJ/KWAIfzMfnLwIa+JsjFuX/46g4xZ3nt5co9mKT1yzvmv7Ab1SHKP5O6YOhH/sEgJNlpKA+5Wo1ntJ4SznXDhpZxgwoVqJ1WzN5VNV9tEsWJ1XEe6wKpokB2tK8/khwe3xthC0fNZ1Dpr3COywrK8Acr/Sqhlv26XAzWDh46nvbBOobMj1h2vSM0PjDpvYZvTqz6CEhitJJJF05GlLyxQsMbG2vHcpb1quDhpFBzPRlUYVqjbNIiNNRoGGlTHR/WSBUzTq274G+8bEQ6umYAQoAVY5DwlnIHwFmL1soLpCJ8+lJVtLecDnYp32URvVOWw9/K2DCnQVpNNfFh4O3P217H0mdC2Ji5FLEXfxT5fWJ2Ntsq7q/fx3+BfvQ2CQ76V/2hc3ABzgvXwB1CUYNP2mpVZlL4zDdVssSwNJBeVvcK4SkgsH7ElX')
