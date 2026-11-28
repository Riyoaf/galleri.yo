import re

with open('scratch/restored_hero.txt', 'r', encoding='utf-8') as f:
    restored_hero = f.read()

with open('components/profile/profile-detail-section.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove import of InteractiveLandscapeCeo if present
content = content.replace('import { InteractiveLandscapeCeo } from "@/components/profile/interactive-landscape-ceo"\n', '')

# Replace section content from <section className="pt-6 sm:pt-10 pb-4 px-4 sm:px-8 lg:px-12 relative overflow-hidden"> to {/* SECTION 2
pattern = r'<section className="pt-6 sm:pt-10 pb-4 px-4 sm:px-8 lg:px-12 relative overflow-hidden">.*?(?=\s*\{/\* SECTION 2)'
content = re.sub(pattern, restored_hero, content, flags=re.DOTALL)

with open('components/profile/profile-detail-section.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Restored successfully!')
