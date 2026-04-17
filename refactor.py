import os
import re

def walk_dir(directory):
    results = []
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('Calculator.tsx'):
                results.append(os.path.join(root, file))
    return results

src_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src/modules/distributions')
files = walk_dir(src_dir)

for file_path in files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    if 'renderChart={' in content:
        print(f"Skipping {os.path.basename(file_path)} (already has renderChart)")
        continue

    # Note: re.DOTALL treats dot as any char including newline
    report_actions_regex = re.compile(r'<ReportActions[\s\S]*?chartElementId="([^"]+)"[\s\S]*?\/>')
    match = report_actions_regex.search(content)

    if not match:
        print(f"No ReportActions found in {os.path.basename(file_path)} or format differs")
        continue

    chart_element_id = match.group(1)

    # find ResponsiveContainer block
    start_container_regex = re.compile(f'id="{chart_element_id}"[^>]*>\\s*(<ResponsiveContainer[\\s\\S]*?<\\/ResponsiveContainer>)')
    container_match = start_container_regex.search(content)

    if not container_match:
        print(f"Could not find ResponsiveContainer block for {chart_element_id} in {os.path.basename(file_path)}")
        continue

    responsive_container_block = container_match.group(1)
    
    responsive_container_block = responsive_container_block.replace('width="100%"', 'width={800}')
    responsive_container_block = responsive_container_block.replace('height="100%"', 'height={400}')

    # In the extracted block, replace t( with tLocal( using \bt\(
    translated_block = re.sub(r'\bt\(', 'tLocal(', responsive_container_block)

    original_report_actions = match.group(0)
    # create replacement
    new_report_actions = re.sub(
        r'\/>$',
        f'renderChart={{(tLocal) => (\n                  {translated_block.replace(chr(10), chr(10) + "                  ")}\n                )}}\n              />',
        original_report_actions
    )

    new_content = content.replace(original_report_actions, new_report_actions)

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
        
    print(f"Updated {os.path.basename(file_path)}")
