import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import type { IssueCategory } from '@/types/civic';
import { HAZARD_TEMPLATES } from '@/lib/hazardTemplates';

const VALID_CATEGORIES: IssueCategory[] = [
  'pothole',
  'waterlogging',
  'garbage',
  'overflowing_dustbin',
  'open_manhole',
  'streetlight',
  'damaged_infrastructure',
  'fallen_tree',
  'electrical',
  'water_leak',
  'sewage_leak',
  'construction_debris',
  'traffic_signal',
  'encroachment',
  'other',
];

export interface StructuredAnalyzeResult {
  ok: true;
  is_civic_issue: boolean;
  detected_object: string;
  category: IssueCategory;
  title: string;
  description: string;
  confidence: number;
  priority: 'Critical' | 'High' | 'Moderate' | 'Low' | 'Uncertain';
  visual_evidence: string;
  recommended_department: string;
  recommended_action: string;
  severity: 1 | 2 | 3 | 4 | 5;
  severityLabel: string;
  estimatedDimensions: string;
  earlyFixCostInr: string;
  delayRiskCostInr: string;
  department: string;
  slaHours: number;
  complaintBodyEn: string;
  complaintBodyHi: string;
  source: 'gemini';
}

const SYSTEM_INSTRUCTION = `You are CivicSnap AI, a strict municipal infrastructure and public safety vision inspector.
Follow these rules without exception:
1. First examine the actual visual contents of the photograph and identify what object(s) and condition are genuinely visible ("detected_object").
2. Determine whether a real civic infrastructure hazard or municipal maintenance issue is genuinely present ("is_civic_issue": true or false).
3. You MUST return "is_civic_issue": false and "category": "none" (with confidence <= 40 or high confidence in non-civic) when the image shows:
   - A normal, intact road with no structural damage.
   - A dumper truck, garbage truck, or construction vehicle merely driving or parked (a vehicle is NOT a pothole or illegal dump).
   - A regular, intact dustbin that is not overflowing.
   - A blurry, severely underexposed/dark, or unreadable photograph without clear visual evidence.
   - Any unrelated object (indoor scene, person, animal, food, electronics, screenshot, landscape, etc.).
4. Never invent hazards that are not visible, and never assume an incident merely from surroundings.
5. When "is_civic_issue" is true, classify strictly into ONE of:
   "pothole", "waterlogging", "garbage", "overflowing_dustbin", "open_manhole", "streetlight", "damaged_infrastructure", "fallen_tree", "electrical", "water_leak", "sewage_leak", "construction_debris", "traffic_signal", "encroachment", "other".
6. Do NOT fabricate measurements, depths, or repair costs. Set "estimated_dimensions", "early_fix_cost_inr", and "delay_risk_cost_inr" to "Requires manual verification" unless an explicit calibrated reference is visible in the frame.
7. Set "confidence" (0-100) honestly: 80-100 only when the hazard is unmistakable and clearly visible; 55-79 when plausible but partially occluded/ambiguous; below 55 when uncertain or unclear.`;

function normalizeCategory(val: unknown): IssueCategory | 'none' {
  if (typeof val === 'string') {
    const cleaned = val.trim().toLowerCase();
    if (cleaned === 'none' || cleaned === 'not_civic_issue') return 'none';
    if (VALID_CATEGORIES.includes(cleaned as IssueCategory)) {
      return cleaned as IssueCategory;
    }
  }
  return 'other';
}

function priorityToSeverity(priority: string): {
  severity: 1 | 2 | 3 | 4 | 5;
  severityLabel: string;
  slaHours: number;
} {
  switch (priority) {
    case 'Critical':
      return { severity: 5, severityLabel: 'Critical', slaHours: 12 };
    case 'High':
      return { severity: 4, severityLabel: 'High', slaHours: 24 };
    case 'Moderate':
      return { severity: 3, severityLabel: 'Moderate', slaHours: 48 };
    case 'Low':
      return { severity: 2, severityLabel: 'Low', slaHours: 72 };
    default:
      return { severity: 3, severityLabel: 'Moderate', slaHours: 48 };
  }
}

export async function POST(req: NextRequest) {
  let imageDataUrl = '';
  let address = '';

  try {
    const body = (await req.json()) as {
      imageDataUrl?: string;
      address?: string;
    };
    imageDataUrl = body.imageDataUrl ?? '';
    address = body.address ?? '';
  } catch {
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'INVALID_REQUEST',
        message: 'Invalid JSON request body.',
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'MISSING_API_KEY',
        message:
          'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local (server-only) to enable live Gemini Vision analysis, or select a category manually.',
      },
      { status: 503 }
    );
  }

  const match = imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'INVALID_IMAGE',
        message: 'Please upload a valid JPEG, PNG, or WebP photograph.',
      },
      { status: 400 }
    );
  }

  const [, mimeType, base64Data] = match;
  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3-flash-preview';
  const fallbackModels = [primaryModel, 'gemini-3.1-flash-lite-preview'].filter(
    (m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx
  );
  const ai = new GoogleGenAI({ apiKey });

  async function callModelWithTimeout(targetModel: string) {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('TIMEOUT')), 15000)
    );
    return Promise.race([
      ai.models.generateContent({
        model: targetModel,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
              {
                text: `Inspect this photograph${
                  address ? ` (captured near ${address})` : ''
                } and return structured JSON following the system rubric.`,
              },
            ],
          },
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              is_civic_issue: { type: Type.BOOLEAN },
              detected_object: { type: Type.STRING },
              category: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
              priority: { type: Type.STRING },
              visual_evidence: { type: Type.STRING },
              estimated_dimensions: { type: Type.STRING },
              early_fix_cost_inr: { type: Type.STRING },
              delay_risk_cost_inr: { type: Type.STRING },
              recommended_department: { type: Type.STRING },
              recommended_action: { type: Type.STRING },
              complaint_body_en: { type: Type.STRING },
              complaint_body_hi: { type: Type.STRING },
            },
            required: [
              'is_civic_issue',
              'detected_object',
              'category',
              'title',
              'description',
              'confidence',
              'priority',
              'visual_evidence',
              'estimated_dimensions',
              'early_fix_cost_inr',
              'delay_risk_cost_inr',
              'recommended_department',
              'recommended_action',
              'complaint_body_en',
              'complaint_body_hi',
            ],
          },
        },
      }),
      timeoutPromise,
    ]);
  }

  try {
    let response: Awaited<ReturnType<typeof callModelWithTimeout>> | null = null;
    let lastErr: unknown = null;
    for (const candidateModel of fallbackModels) {
      try {
        response = await callModelWithTimeout(candidateModel);
        break;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        const retryable =
          msg === 'TIMEOUT' || /429|RESOURCE_EXHAUSTED|quota|404|NOT_FOUND/i.test(msg);
        if (!retryable) throw err;
      }
    }
    if (!response) throw lastErr;

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        {
          ok: false,
          errorCode: 'EMPTY_RESPONSE',
          message: 'AI returned an empty response. Please try again.',
        },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(text) as Record<string, unknown>;
    const isCivic = Boolean(parsed.is_civic_issue);
    const rawCat = normalizeCategory(parsed.category);
    const category: IssueCategory = rawCat === 'none' ? 'other' : rawCat;
    const tpl = HAZARD_TEMPLATES[category];

    const rawConfidence = Math.min(
      100,
      Math.max(0, Math.round(Number(parsed.confidence) || 0))
    );
    const confidence = isCivic ? rawConfidence : Math.min(rawConfidence, 35);

    const priorityRaw = String(parsed.priority || 'Moderate');
    const priority: StructuredAnalyzeResult['priority'] =
      priorityRaw === 'Critical' ||
      priorityRaw === 'High' ||
      priorityRaw === 'Moderate' ||
      priorityRaw === 'Low' ||
      priorityRaw === 'Uncertain'
        ? priorityRaw
        : 'Moderate';

    const sev = priorityToSeverity(priority);

    const result: StructuredAnalyzeResult = {
      ok: true,
      is_civic_issue: isCivic,
      detected_object:
        typeof parsed.detected_object === 'string' && parsed.detected_object
          ? parsed.detected_object
          : 'Unidentified subject',
      category,
      title:
        typeof parsed.title === 'string' && parsed.title
          ? parsed.title
          : isCivic
          ? tpl.title
          : 'No Civic Hazard Detected',
      description:
        typeof parsed.description === 'string' && parsed.description
          ? parsed.description
          : tpl.description,
      confidence,
      priority: isCivic ? priority : 'Uncertain',
      visual_evidence:
        typeof parsed.visual_evidence === 'string' && parsed.visual_evidence
          ? parsed.visual_evidence
          : 'No clear hazard evidence observed.',
      recommended_department:
        typeof parsed.recommended_department === 'string' &&
        parsed.recommended_department
          ? parsed.recommended_department
          : tpl.department,
      recommended_action:
        typeof parsed.recommended_action === 'string' && parsed.recommended_action
          ? parsed.recommended_action
          : 'Inspect site and verify manually.',
      severity: sev.severity,
      severityLabel: isCivic ? sev.severityLabel : 'Uncertain',
      estimatedDimensions:
        typeof parsed.estimated_dimensions === 'string' && parsed.estimated_dimensions
          ? parsed.estimated_dimensions
          : 'Requires manual verification',
      earlyFixCostInr:
        typeof parsed.early_fix_cost_inr === 'string' && parsed.early_fix_cost_inr
          ? parsed.early_fix_cost_inr
          : 'Requires manual verification',
      delayRiskCostInr:
        typeof parsed.delay_risk_cost_inr === 'string' && parsed.delay_risk_cost_inr
          ? parsed.delay_risk_cost_inr
          : 'Requires manual verification',
      department:
        typeof parsed.recommended_department === 'string' &&
        parsed.recommended_department
          ? parsed.recommended_department
          : tpl.department,
      slaHours: sev.slaHours,
      complaintBodyEn:
        typeof parsed.complaint_body_en === 'string' && parsed.complaint_body_en
          ? parsed.complaint_body_en
          : tpl.complaintBodyEn,
      complaintBodyHi:
        typeof parsed.complaint_body_hi === 'string' && parsed.complaint_body_hi
          ? parsed.complaint_body_hi
          : tpl.complaintBodyHi,
      source: 'gemini',
    };

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === 'TIMEOUT') {
      return NextResponse.json(
        {
          ok: false,
          errorCode: 'TIMEOUT',
          message: 'AI analysis timed out after 15s. Please try again.',
        },
        { status: 504 }
      );
    }
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
      return NextResponse.json(
        {
          ok: false,
          errorCode: 'QUOTA_EXCEEDED',
          message: 'Gemini API quota or rate limit exceeded. Please wait and retry.',
        },
        { status: 429 }
      );
    }
    if (/401|403|API_KEY_INVALID|permission/i.test(msg)) {
      return NextResponse.json(
        {
          ok: false,
          errorCode: 'INVALID_API_KEY',
          message: 'GEMINI_API_KEY is invalid or lacks permission for this model.',
        },
        { status: 401 }
      );
    }
    if (/Unable to process input image|INVALID_ARGUMENT/i.test(msg)) {
      return NextResponse.json(
        {
          ok: false,
          errorCode: 'INVALID_IMAGE',
          message: 'The uploaded image could not be processed. Please upload a clearer, standard-resolution JPEG or PNG photo.',
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'AI_UNAVAILABLE',
        message: 'AI analysis service failed. Check server logs or select a category manually.',
      },
      { status: 502 }
    );
  }
}
