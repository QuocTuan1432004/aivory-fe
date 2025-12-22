"""
Script để kiểm tra audio file được gửi từ frontend
"""

import os
import wave
import json
from pathlib import Path

def check_audio_file(filepath):
    """Kiểm tra chi tiết file audio"""
    print(f"\n{'='*60}")
    print(f"Checking: {filepath}")
    print(f"{'='*60}")
    
    if not os.path.exists(filepath):
        print(f"❌ File không tồn tại!")
        return
    
    # Basic info
    file_size = os.path.getsize(filepath)
    file_ext = os.path.splitext(filepath)[1]
    
    print(f"📁 File Info:")
    print(f"   Extension: {file_ext}")
    print(f"   Size: {file_size:,} bytes ({file_size/1024:.2f} KB)")
    
    # Read first few bytes to detect format
    with open(filepath, 'rb') as f:
        header = f.read(12)
        
    print(f"\n🔍 File Header (first 12 bytes):")
    print(f"   Hex: {header.hex()}")
    print(f"   ASCII: {header}")
    
    # Detect format
    if header[:4] == b'RIFF' and header[8:12] == b'WAVE':
        print(f"\n✅ Format: WAV (RIFF WAVE)")
        try:
            check_wav_details(filepath)
        except Exception as e:
            print(f"   ⚠️  WAV parsing error: {e}")
    
    elif header[:4] == b'\x1a\x45\xdf\xa3':  # EBML
        print(f"\n✅ Format: WebM (EBML container)")
        print(f"   This is correct for Chrome/Firefox MediaRecorder")
        print(f"   Backend should handle WebM → WAV conversion")
    
    elif header[:4] == b'OggS':
        print(f"\n✅ Format: Ogg")
        print(f"   Backend should handle Ogg → WAV conversion")
    
    elif header[4:8] == b'ftyp':
        print(f"\n✅ Format: MP4/M4A")
        print(f"   Backend should handle MP4 → WAV conversion")
    
    else:
        print(f"\n⚠️  Unknown format or corrupted file")
    
    print(f"\n{'='*60}\n")

def check_wav_details(filepath):
    """Chi tiết file WAV"""
    try:
        with wave.open(filepath, 'rb') as wav:
            print(f"\n   WAV Details:")
            print(f"   - Channels: {wav.getnchannels()} ({'Mono' if wav.getnchannels() == 1 else 'Stereo'})")
            print(f"   - Sample Width: {wav.getsampwidth()} bytes ({wav.getsampwidth() * 8} bit)")
            print(f"   - Sample Rate: {wav.getframerate()} Hz")
            print(f"   - Frames: {wav.getnframes()}")
            
            duration = wav.getnframes() / wav.getframerate()
            print(f"   - Duration: {duration:.2f} seconds")
            
            if duration < 0.5:
                print(f"   ⚠️  Recording too short! (< 0.5s)")
            elif duration < 1.0:
                print(f"   ⚠️  Recording very short (< 1s)")
            else:
                print(f"   ✅ Duration OK")
                
    except wave.Error as e:
        print(f"   ❌ Invalid WAV file: {e}")

def check_backend_uploads(backend_path):
    """Kiểm tra thư mục uploads của backend"""
    uploads_dir = Path(backend_path) / "uploads" / "audio"
    
    print(f"\n{'='*60}")
    print(f"Checking Backend Uploads")
    print(f"{'='*60}")
    print(f"Directory: {uploads_dir}")
    
    if not uploads_dir.exists():
        print(f"❌ Directory không tồn tại!")
        print(f"   Backend chưa nhận được file nào hoặc chưa tạo thư mục")
        return
    
    audio_files = list(uploads_dir.glob("*.*"))
    
    if not audio_files:
        print(f"\n⚠️  Không có file audio nào trong thư mục")
        print(f"   Possible reasons:")
        print(f"   1. Frontend chưa gửi recording")
        print(f"   2. Backend lỗi khi save file")
        print(f"   3. File bị xóa sau khi xử lý")
        return
    
    print(f"\n📦 Found {len(audio_files)} file(s):")
    
    for filepath in sorted(audio_files, key=os.path.getmtime, reverse=True):
        file_size = os.path.getsize(filepath)
        modified = os.path.getmtime(filepath)
        
        from datetime import datetime
        mod_time = datetime.fromtimestamp(modified).strftime('%Y-%m-%d %H:%M:%S')
        
        print(f"\n   File: {filepath.name}")
        print(f"   Size: {file_size:,} bytes ({file_size/1024:.2f} KB)")
        print(f"   Modified: {mod_time}")
        
        # Check file
        check_audio_file(str(filepath))

def main():
    print("""
╔══════════════════════════════════════════════════════════════╗
║         Audio File Verification Tool                         ║
║         Kiểm tra file audio từ Frontend → Backend            ║
╚══════════════════════════════════════════════════════════════╝
    """)
    
    # Option 1: Check specific file
    print("\n1️⃣  Check specific audio file:")
    print("   Nhập đường dẫn file audio để kiểm tra")
    print("   Example: D:\\backend\\uploads\\audio\\user1_hello_123.wav")
    
    # Option 2: Check backend uploads folder
    print("\n2️⃣  Check backend uploads folder:")
    print("   Nhập đường dẫn backend directory")
    print("   Example: D:\\backend")
    
    choice = input("\nChoice (1/2) hoặc Enter để skip: ").strip()
    
    if choice == "1":
        filepath = input("File path: ").strip().strip('"')
        check_audio_file(filepath)
    
    elif choice == "2":
        backend_path = input("Backend directory: ").strip().strip('"')
        check_backend_uploads(backend_path)
    
    print("\n" + "="*60)
    print("Expected Flow:")
    print("="*60)
    print("""
    Frontend (Browser):
    1. MediaRecorder records → Creates WebM/Opus chunks
    2. Create Blob with CORRECT mimeType (audio/webm)
    3. Send FormData with file extension matching MIME type
    
    Backend (FastAPI):
    1. Receive file (WebM/Ogg/MP4)
    2. Save to uploads/audio/
    3. Convert to WAV using FFmpeg/pydub if needed
    4. Process with Whisper (expects WAV 16kHz mono)
    
    Common Issues:
    ❌ Frontend sends WebM but names it .wav
    ❌ Backend expects WAV but receives WebM
    ❌ No audio conversion in backend
    ❌ File size = 0 or too small (< 1KB)
    ❌ Recording duration < 1 second
    """)
    
    print("\n💡 Tips:")
    print("   - Download recorded file từ browser và mở bằng VLC")
    print("   - Check MIME type trong DevTools Network tab")
    print("   - Backend phải có FFmpeg để convert audio formats")
    print("   - Whisper cần WAV 16kHz mono để transcribe tốt nhất")

if __name__ == "__main__":
    main()
