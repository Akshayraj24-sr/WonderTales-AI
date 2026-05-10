'use client';

import { type StoryOutput, type StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { type LevelInfo } from './xp';
import { CHAR_EMOJI_MAP } from './constants';

/**
 * Copies the entire story text to the clipboard.
 */
export async function copyStoryToClipboard(story: StoryOutput) {
  try {
    const text = `${story.title}\n\n${story.summary}\n\n` + 
      story.chapters.map(c => `Chapter ${c.chapter_number}: ${c.chapter_title}\n${c.story_text}`).join('\n\n');
    
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy!', err);
    return false;
  }
}

/**
 * Generates a beautiful shareable image card for the story.
 */
export async function generateShareImage(story: StoryOutput, input: StoryInput, name: string, avatar: string, level: LevelInfo) {
  if (typeof window === 'undefined' || !(window as any).html2canvas) {
    console.error('html2canvas not loaded');
    return;
  }
  const html2canvas = (window as any).html2canvas;

  // Create temporary container for the share card
  const container = document.createElement('div');
  container.className = 'share-card-container';
  Object.assign(container.style, {
    position: 'absolute',
    left: '-9999px',
    top: '0',
    width: '400px',
    height: '600px',
    background: 'linear-gradient(135deg, #7C3AED 0%, #1E1B4B 100%)',
    padding: '40px',
    color: 'white',
    fontFamily: "'Fredoka', sans-serif",
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    textAlign: 'center',
    boxSizing: 'border-box',
    borderRadius: '24px',
    zIndex: '-1'
  });

  const firstSentence = (story.chapters[0].story_text.split(/[.!?]/)[0] || 'Once upon a time') + '...';
  const charEmoji = CHAR_EMOJI_MAP[input.characterType] || '✨';
  
  container.innerHTML = `
    <div style="font-size: 14px; opacity: 0.8; font-weight: bold; letter-spacing: 2px;">✨ WONDERTALES</div>
    <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 20px; width: 100%;">
      <div style="font-size: 100px; line-height: 1; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.4));">${story.chapters[0].emoji_illustration}</div>
      <div style="font-size: 28px; font-weight: bold; line-height: 1.2;">${story.title}</div>
      <div style="font-size: 18px; font-weight: 500; opacity: 0.9;">${charEmoji} ${input.characterName || 'Brave Friend'} the ${input.characterType || 'Explorer'}</div>
      <div style="font-size: 14px; font-style: italic; opacity: 0.6; line-height: 1.5; padding: 0 10px; max-width: 280px; font-family: 'Nunito', sans-serif;">"${firstSentence}"</div>
    </div>
    
    <div style="width: 100%; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 30px; display: flex; align-items: center; justify-content: center; gap: 15px;">
      <div style="font-size: 40px;">${avatar}</div>
      <div style="text-align: left;">
        <div style="font-size: 16px; font-weight: bold;">Created by ${name}</div>
        <div style="font-size: 12px; opacity: 0.7; font-weight: bold;">${level.emoji} ${level.name}</div>
      </div>
    </div>
    <div style="font-size: 10px; opacity: 0.4; margin-top: 10px; font-weight: bold; letter-spacing: 1px;">CREATE YOUR MAGIC AT WONDERTALES.AI</div>
  `;

  document.body.appendChild(container);
  
  try {
    const canvas = await html2canvas(container, {
      backgroundColor: null,
      scale: 3,
      logging: false,
      useCORS: true,
      allowTaint: true
    });
    
    const link = document.createElement('a');
    link.download = `WonderTales-${story.title.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('Image export failed', err);
  } finally {
    document.body.removeChild(container);
  }
}

/**
 * Generates a high-quality PDF storybook.
 */
export async function generateStoryPdf(story: StoryOutput, name: string, avatar: string, level: LevelInfo) {
  if (typeof window === 'undefined' || !(window as any).jspdf) {
    console.error('jsPDF not loaded');
    return;
  }
  const { jsPDF } = (window as any).jspdf;
  const doc = new jsPDF();

  // Page 1: Cover
  doc.setFillColor(124, 58, 237); // Purple #7C3AED
  doc.rect(0, 0, 210, 297, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(60);
  doc.text(story.chapters[0].emoji_illustration, 105, 100, { align: 'center' });
  
  doc.setFontSize(30);
  doc.text(story.title, 105, 130, { align: 'center', maxWidth: 180 });
  
  doc.setFontSize(18);
  doc.text(`by ${name}`, 105, 160, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text('WonderTales ✨', 105, 270, { align: 'center' });

  // Chapters
  story.chapters.forEach((chapter) => {
    doc.addPage();
    doc.setTextColor(124, 58, 237);
    doc.setFontSize(12);
    doc.text(`Chapter ${chapter.chapter_number}`, 20, 30);
    
    doc.setFontSize(22);
    doc.text(chapter.chapter_title, 20, 45, { maxWidth: 170 });
    
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(14);
    const lines = doc.splitTextToSize(chapter.story_text, 170);
    doc.text(lines, 20, 65, { lineHeightFactor: 1.6 });
    
    doc.setFontSize(40);
    doc.text(chapter.emoji_illustration, 190, 270, { align: 'right' });
  });

  // Final Page
  doc.addPage();
  doc.setFillColor(250, 250, 255);
  doc.rect(0, 0, 210, 297, 'F');
  
  doc.setTextColor(124, 58, 237);
  doc.setFontSize(40);
  doc.text('The End ✨', 105, 120, { align: 'center' });
  
  doc.setFontSize(60);
  doc.text(avatar, 105, 160, { align: 'center' });
  doc.setFontSize(20);
  doc.text(name, 105, 180, { align: 'center' });
  doc.setFontSize(14);
  doc.setTextColor(150, 150, 150);
  doc.text(`${level.emoji} ${level.name}`, 105, 190, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text('Created with WonderTales AI', 105, 270, { align: 'center' });

  doc.save(`WonderTales-${story.title.replace(/\s+/g, '-')}-by-${name.replace(/\s+/g, '-')}.pdf`);
}
