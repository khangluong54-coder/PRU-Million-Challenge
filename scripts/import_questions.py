"""Convert the Questions sheet in the PRU QUIZ Excel template into questions.json.
Usage: python scripts/import_questions.py path/to/Question_Bank.xlsx
Requires openpyxl for Excel import only. The website itself has no dependencies.
"""
from pathlib import Path
import argparse
import json
import openpyxl

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('workbook', type=Path)
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'questions.json')
args = parser.parse_args()
sheet = openpyxl.load_workbook(args.workbook, read_only=True, data_only=True)['Questions']
rows = iter(sheet.values)
header = tuple(next(rows))[:8]
expected = ('ID', 'Question', 'A', 'B', 'C', 'D', 'Correct', 'Difficulty')
if header != expected:
    raise ValueError(f'Invalid header: {header}. Expected: {expected}')
questions, seen = [], set()
for row in rows:
    row = row[:8]
    if all(v is None for v in row):
        continue
    if len(row) != 8 or any(v is None or not str(v).strip() for v in row):
        raise ValueError(f'Missing value in Excel row: {row}')
    raw_id, question, a, b, c, d, correct, difficulty = row
    qid = int(raw_id)
    if qid < 1 or qid in seen or float(raw_id) != qid:
        raise ValueError(f'Invalid or duplicate question ID: {raw_id}')
    correct = str(correct).strip().upper()
    difficulty = {'veryeasy':'VeryEasy','easy':'Easy','medium':'Medium','hard':'Hard','veryhard':'VeryHard'}.get(str(difficulty).strip().lower())
    if correct not in ('A', 'B', 'C', 'D') or difficulty is None:
        raise ValueError(f'Invalid answer/difficulty: {qid}')
    seen.add(qid)
    questions.append({'id': qid, 'question': str(question).strip(), 'answers': [str(v).strip() for v in (a,b,c,d)], 'correct': correct, 'difficulty': difficulty})
if not questions:
    raise ValueError('No questions found.')
args.output.write_text(json.dumps(questions, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Saved {len(questions)} questions to {args.output}')
for level in ('VeryEasy','Easy','Medium','Hard','VeryHard'):
    print(level, sum(q['difficulty'] == level for q in questions))
