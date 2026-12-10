# Synthetic local-only API for scripts/verify-web-error-paths.py.
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
import json
class H(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def reply(self,data,status=200):
  self.send_response(status);self.send_header('content-type','application/json');self.send_header('access-control-allow-origin','http://127.0.0.1:3180');self.send_header('access-control-allow-credentials','true');self.send_header('access-control-allow-methods','GET,POST,DELETE,OPTIONS');self.send_header('access-control-allow-headers','content-type');self.end_headers();self.wfile.write(json.dumps(data).encode())
 def do_OPTIONS(self):self.reply({},204)
 def do_GET(self):
  if self.path.startswith('/api/saves/'):self.reply({'url':'http://127.0.0.1:3181/destination?q=one%20two&x=1#section','title':'Saved fixture','description':None,'cachedImageUrl':None,'partnerName':'Fixture'})
  elif self.path=='/destination?q=one%20two&x=1':self.reply({'destination':True})
  elif self.path=='/api/auth/me':self.reply({'id':'self','whatsappVerified':True})
  elif self.path=='/api/partner':self.reply({'id':'fixture','name':'Fixture partner','brandName':None,'apiKey':'fixture-key','buttonLabel':'Keep','plan':'free','monthlySaveLimit':100,'savesThisMonth':0,'allowedDomains':['example.org'],'returnTrackingEnabled':False})
  elif self.path=='/api/partner/members':self.reply({'members':[{'id':'self','userId':'self','email':'self@example.org','role':'admin','createdAt':'2026-12-10'},{'id':'other','userId':'other','email':'other@example.org','role':'admin','createdAt':'2026-12-10'}],'invites':[{'id':'invite','email':'invite@example.org','createdAt':'2026-12-10'}]})
  else:self.reply({'error':'Synthetic failure'},500)
 def do_POST(self):self.reply({},204)
 def do_DELETE(self):self.reply({'error':'Synthetic deletion failure'},500)
ThreadingHTTPServer(('127.0.0.1',3181),H).serve_forever()
