"""Max — cliente do Windows (Python 3.9+, sem dependências).
Segurança: pareamento por código de 6 dígitos (expira em 5 min), token secreto de 32 bytes,
cada requisição assinada com HMAC-SHA256 + carimbo de tempo (anti-replay), ações em lista fechada,
e só aceita IPs da rede local. Rode: python max_pc_server.py"""
import hmac, hashlib, json, secrets, socket, time, os, ctypes, ipaddress, platform
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8765
STORE = os.path.join(os.path.expanduser('~'), '.max_pc.json')
state = json.load(open(STORE)) if os.path.exists(STORE) else {'token': None}
pair = {'code': f'{secrets.randbelow(10**6):06d}', 'exp': time.time() + 300}
seen = set()

def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try: s.connect(('10.255.255.255', 1)); return s.getsockname()[0]
    except Exception: return '127.0.0.1'
    finally: s.close()

def do_action(a):
    if a.get('action') == 'lock' and platform.system() == 'Windows':
        ctypes.windll.user32.LockWorkStation(); return 'ok'
    if a.get('action') == 'notify':
        txt = str(a.get('text', ''))[:200]; print('\n[AVISO DO CELULAR]', txt)
        if platform.system() == 'Windows': ctypes.windll.user32.MessageBoxW(0, txt, 'Max', 0x40000)
        return 'ok'
    raise ValueError('ação não permitida')

class H(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code)
        self.send_header('Content-Type', 'application/json'); self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Max-Ts, X-Max-Sig'); self.end_headers(); self.wfile.write(b)
    def do_OPTIONS(self): self._send(204, {})
    def _guard(self, body=b''):
        if not ipaddress.ip_address(self.client_address[0]).is_private: return False
        ts, sig = self.headers.get('X-Max-Ts', '0'), self.headers.get('X-Max-Sig', '')
        if not state['token'] or abs(time.time() * 1000 - int(ts)) > 30000 or sig in seen: return False
        exp = hmac.new(state['token'].encode(), (self.path + ts).encode() + body, hashlib.sha256).hexdigest()
        ok = hmac.compare_digest(exp, sig); seen.add(sig); return ok
    def _body(self): return self.rfile.read(int(self.headers.get('Content-Length', 0)))
    def do_GET(self):
        if self.path == '/status' and self._guard(): return self._send(200, {'name': socket.gethostname(), 'online': True})
        self._send(403, {'error': 'negado'})
    def do_POST(self):
        body = self._body()
        if self.path == '/pair':
            d = json.loads(body or b'{}')
            if time.time() < pair['exp'] and hmac.compare_digest(str(d.get('code', '')), pair['code']):
                state['token'] = secrets.token_hex(32); json.dump(state, open(STORE, 'w')); pair['exp'] = 0
                print('Pareado com', d.get('device')); return self._send(200, {'token': state['token'], 'name': socket.gethostname()})
            return self._send(403, {'error': 'código inválido'})
        if self.path == '/action' and self._guard(body):
            try: return self._send(200, {'result': do_action(json.loads(body))})
            except Exception as e: return self._send(400, {'error': str(e)})
        self._send(403, {'error': 'negado'})
    def log_message(self, *a): pass

if __name__ == '__main__':
    ip = lan_ip()
    print(f'Max PC — {socket.gethostname()}\nIP: {ip}  Porta: {PORT}\nCódigo de pareamento: {pair["code"]} (válido por 5 min)')
    print('Permita o Python no Firewall do Windows apenas em "Redes privadas".')
    ThreadingHTTPServer((ip, PORT), H).serve_forever()
