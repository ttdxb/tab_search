from PIL import Image, ImageDraw

def create_icon(size, filename):
    img = Image.new('RGBA', (size, size), (30, 30, 30, 255))
    draw = ImageDraw.Draw(img)
    
    # 画一个圆形背景
    margin = size // 8
    draw.ellipse([margin, margin, size - margin, size - margin], fill=(66, 133, 244, 255))
    
    # 画放大镜
    center = size // 2
    r = size // 4
    line_width = max(2, size // 16)
    
    # 镜片
    draw.ellipse(
        [center - r, center - r - size // 10, center + r, center + r - size // 10],
        outline=(255, 255, 255, 255),
        width=line_width
    )
    
    # 柄
    handle_start = (center + int(r * 0.6), center + int(r * 0.6) - size // 10)
    handle_end = (center + r + size // 8, center + r + size // 8 - size // 10)
    draw.line([handle_start, handle_end], fill=(255, 255, 255, 255), width=line_width)
    
    img.save(filename)
    print(f"Created {filename} ({size}x{size})")

create_icon(16, "icon16.png")
create_icon(48, "icon48.png")
create_icon(128, "icon128.png")
