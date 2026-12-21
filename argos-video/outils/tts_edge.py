import sys, truststore; truststore.inject_into_ssl()
from edge_tts.__main__ import main
sys.exit(main())
