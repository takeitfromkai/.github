[Kai](../README.md) / Narration · [Русский](voice.ru.md)

# HTTP 200, and the end of the sentence is missing

A text-to-speech API returned success and a valid audio file. In one language 29 of 30 finished films had holes where long passages should have ended.

## The trace

The API also returns the start and end time of every character. When it stops speaking early, the remaining characters all land on one moment:

```text
'a' 1.68 1.74
'y' 1.74 1.80
'.' 1.80 1.86
' ' 1.86 1.86   <- nothing spoken from here
'N' 1.86 1.86
'o' 1.86 1.86
```
*Synthetic example. In that language a full request ran past 400 seconds of audio, and that's roughly where the voice stopped.*

## Three versions of one check

1. **Twelve or more characters share the same timestamp at the end.** Found every known cut in old recordings, missed a hole in the middle.
2. **Any character with zero duration.** Too strict. The service gives zero to letters it did speak: 11 in 175,703. Now a single zero between two timed characters is ignored.
3. **Timestamps plus the audio itself.** Plausible times over silence aren't speech. The first thresholds rejected a good passage in 20 of 30 films, so I took new ones from the archive. That left no false alarms on those 30 films.

```python
for i, mark in enumerate(marks):
    alone = (0 < i < len(marks) - 1
             and marks[i-1] == marks[i+1] == "timed")
    lost += mark == "zero" and not alone
```
*Condensed.*

## Interrupted requests

I save the audio **before** checking it so I can inspect a passage again without sending a new request. The system writes a marker to disk before sending each request. If the connection drops after that, it won't retry automatically.

## Limits

One service, one voice model. The thresholds come from the same archive they were tested on. Loudness can confirm that audio is present. It can't tell whether the right words were spoken.
