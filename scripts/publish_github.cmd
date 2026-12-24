@echo off
cd /d E:\dsh\diffpair-inspector
"C:\Espressif\tools\python\python.exe" "E:\dsh\diffpair-inspector\scripts\publish_to_github.py" >> "E:\dsh\diffpair-inspector\.git\publish.log" 2>&1
