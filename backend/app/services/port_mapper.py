import json
import re
from pathlib import Path
from typing import Optional, Dict, Any, List

DATA_FILE = Path(__file__).parent.parent.parent / "data" / "ports_airports.json"

class PortMapper:
    def __init__(self):
        self.ports: List[Dict[str, Any]] = []
        self._lookup: Dict[str, Dict[str, Any]] = {}
        self._load()

    def _load(self):
        if not DATA_FILE.exists():
            return
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            self.ports = data.get("ports", [])
        
        # Build normalized lookup index
        for p in self.ports:
            # Primary name
            norm_name = self._normalize(p["port_name"])
            self._lookup[norm_name] = p
            
            # City
            norm_city = self._normalize(p["city"])
            if norm_city not in self._lookup:
                self._lookup[norm_city] = p

            # Aliases
            for alias in p.get("aliases", []):
                norm_alias = self._normalize(alias)
                self._lookup[norm_alias] = p

    @staticmethod
    def _normalize(text: str) -> str:
        text = text.lower().strip()
        # Remove country/state prefixes/suffixes like ', florida', ', italy'
        text = re.sub(r'[,()\/]', ' ', text)
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def find_port(self, port_query: str) -> Optional[Dict[str, Any]]:
        """Finds port record by exact match, normalized match, or substring match."""
        if not port_query:
            return None
        
        norm_q = self._normalize(port_query)
        
        # 1. Direct dictionary match
        if norm_q in self._lookup:
            return self._lookup[norm_q]
        
        # 2. Check tokens (e.g. 'Civitavecchia' in 'Civitavecchia Rome')
        for key, port in self._lookup.items():
            if key in norm_q or norm_q in key:
                return port
        
        # 3. Check port name or city contained in query words
        q_words = norm_q.split()
        for p in self.ports:
            p_name = self._normalize(p["port_name"])
            p_city = self._normalize(p["city"])
            if any(w in p_name or w in p_city for w in q_words if len(w) > 3):
                return p
                
        return None

    def get_primary_airport(self, port_query: str) -> Optional[str]:
        """Returns primary IATA airport code for the given port, e.g. 'Civitavecchia' -> 'FCO'."""
        port = self.find_port(port_query)
        if port:
            return port.get("primary_airport")
        return None

    def get_airports(self, port_query: str) -> List[Dict[str, Any]]:
        """Returns list of nearby airports with distance and transfer times."""
        port = self.find_port(port_query)
        if port:
            return port.get("airports", [])
        return []

port_mapper = PortMapper()
