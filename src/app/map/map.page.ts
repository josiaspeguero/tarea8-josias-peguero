import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';

// Student Name: Josias Peguero
// Student ID: 20240165

@Component({
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  standalone: false,
})
export class MapPage implements OnInit {
  private map!: L.Map;
  private formData: any;

  constructor(private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    this.formData = navigation?.extras?.state?.['formData'];
  }

  ngOnInit() {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  private initMap(): void {
    if (!this.formData) {
      console.error('No form data received');
      return;
    }

    const { latitude, longitude, firstName, lastName } = this.formData;

    this.map = L.map('map').setView([latitude, longitude], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    const iconDefault = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41]
    });

    const marker = L.marker([latitude, longitude], { icon: iconDefault }).addTo(this.map);

    this.reverseGeocode(latitude, longitude, firstName, lastName, marker);
  }

  private async reverseGeocode(lat: number, lon: number, firstName: string, lastName: string, marker: L.Marker): Promise<void> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
      );
      const data = await response.json();

      const city = data.address?.city || data.address?.town || data.address?.village || 'Unknown City';
      const country = data.address?.country || 'Unknown Country';

      const popupContent = `
        <div>
          <strong>Name:</strong> ${firstName} ${lastName}<br>
          <strong>City:</strong> ${city}<br>
          <strong>Country:</strong> ${country}
        </div>
      `;

      marker.bindPopup(popupContent).openPopup();
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      marker.bindPopup(`
        <div>
          <strong>Name:</strong> ${firstName} ${lastName}<br>
          <strong>Location:</strong> ${lat}, ${lon}
        </div>
      `).openPopup();
    }
  }
}

