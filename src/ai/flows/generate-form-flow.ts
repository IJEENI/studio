'use server';
/**
 * @fileOverview An AI flow for generating survey forms.
 *
 * - generateForm - A function that handles the form generation process.
 * - GenerateFormInput - The input type for the generateForm function.
 * - GenerateFormOutput - The return type for the generateForm function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateFormInputSchema = z.object({
  topic: z.string().describe('The topic of the form.'),
});
export type GenerateFormInput = z.infer<typeof GenerateFormInputSchema>;

const QuestionSchema = z.object({
    title: z.string().describe('The question text.'),
    type: z.enum([
        'short-answer',
        'paragraph',
        'multiple-choice',
        'checkboxes',
        'dropdown',
        'linear-scale',
        'multiple-choice-grid',
        'checkbox-grid',
        'date',
        'time',
    ]).describe('The type of question.'),
    required: z.boolean().describe('Whether the question is required.'),
    options: z.array(z.object({ value: z.string() })).optional().describe('Options for multiple-choice, checkboxes, or dropdown.'),
    scale: z.object({ from: z.number(), to: z.number(), fromLabel: z.string(), toLabel: z.string() }).optional().describe('Scale for linear-scale questions.'),
    rows: z.array(z.object({ value: z.string() })).optional().describe('Rows for grid questions.'),
    columns: z.array(z.object({ value: z.string() })).optional().describe('Columns for grid questions.'),
});

const GenerateFormOutputSchema = z.object({
  title: z.string().describe('The title of the generated form.'),
  description: z.string().describe('The description of the generated form.'),
  questions: z.array(QuestionSchema).describe('An array of generated questions.'),
});
export type GenerateFormOutput = z.infer<typeof GenerateFormOutputSchema>;


export async function generateForm(input: GenerateFormInput): Promise<GenerateFormOutput> {
  return generateFormFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFormPrompt',
  input: { schema: GenerateFormInputSchema },
  output: { schema: GenerateFormOutputSchema },
  prompt: `You are an expert in creating surveys. A user wants to create a form about "{{topic}}".

Generate a comprehensive survey form for the given topic. The form should have a clear title, a brief description, and a set of diverse and relevant questions.

- The form should contain between 5 and 10 questions.
- Use a variety of question types appropriate for the topic.
- For choice-based questions (multiple-choice, checkboxes, dropdown), provide relevant options.
- For grid questions, define appropriate rows and columns.
- For linear scale questions, define a clear scale with labels.
- Mark at least a few questions as required.

Generate the output in the format specified.
`,
});

const generateFormFlow = ai.defineFlow(
  {
    name: 'generateFormFlow',
    inputSchema: GenerateFormInputSchema,
    outputSchema: GenerateFormOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
