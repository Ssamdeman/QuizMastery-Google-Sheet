import { google } from 'googleapis';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_CLIENT_EMAIL,
      key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'Sheet2!A2:G', // Make sure this matches your sheet name
    });

    const rows = response.data.values;

    // --- NEW: Transformation Logic ---
    if (rows && rows.length) {
      const questions = rows.map((row, index) => ({
        id: index + 1,
        question: row[0] || '', // Question text from column A
        optionA:  row[1] || '', // Option A from column B
        optionB:  row[2] || '', // Option B from column C
        optionC:  row[3] || '', // Option C from column D
        optionD:  row[4] || '', // Option D from column E
        optionE:  row[5] || null, // Option E from column F (can be null)
        correctAnswer: row[6] || '', // Correct Answer from column G
      }));
      
      // Return the clean, transformed data
      return NextResponse.json(questions);
    }
    // --- End of New Logic ---

    // Return empty array if no data is found
    return NextResponse.json([]);

  } catch (error) {
    console.error('The API returned an error: ', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from Google Sheets.' },
      { status: 500 }
    );
  }
}