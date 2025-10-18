import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AGENCIES_MRW } from '../const/AGENCIES';

export interface Agency {
  agencia_id: number;
  estado_id: number;
  nombre: string;
  codigo: string;
  direccion: string;
  latitud: string;
  longitud: string;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class AgencyService {

  constructor() { }

  /**
   * Obtiene todas las agencias disponibles
   */
  getAgencies(): Observable<Agency[]> {
    return of(AGENCIES_MRW as unknown as Agency[]);
  }

  /**
   * Obtiene agencias filtradas por estado
   */
  getAgenciesByState(stateId: number): Observable<Agency[]> {
    const filteredAgencies = (AGENCIES_MRW as unknown as Agency[])
      .filter((agency: Agency) => agency.estado_id === stateId);
    return of(filteredAgencies);
  }

  /**
   * Obtiene agencias filtradas por nombre de estado
   */
  getAgenciesByStateName(stateName: string): Observable<Agency[]> {
    const filteredAgencies = (AGENCIES_MRW as unknown as Agency[])
      .filter((agency: Agency) => agency.estado.toLowerCase().includes(stateName.toLowerCase()));
    return of(filteredAgencies);
  }

  /**
   * Busca agencias por nombre
   */
  searchAgencies(searchTerm: string): Observable<Agency[]> {
    const filteredAgencies = (AGENCIES_MRW as unknown as Agency[])
      .filter((agency: Agency) => 
        agency.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agency.direccion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agency.estado.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return of(filteredAgencies);
  }

  /**
   * Obtiene una agencia por su ID
   */
  getAgencyById(id: number): Observable<Agency | undefined> {
    const agency = (AGENCIES_MRW as unknown as Agency[])
      .find((agency: Agency) => agency.agencia_id === id);
    return of(agency);
  }

  /**
   * Obtiene todos los estados únicos
   */
  getStates(): Observable<{id: number, name: string}[]> {
    const states = (AGENCIES_MRW as unknown as Agency[]).reduce((acc: {id: number, name: string}[], agency: Agency) => {
      const existingState = acc.find((state) => state.id === agency.estado_id);
      if (!existingState) {
        acc.push({
          id: agency.estado_id,
          name: agency.estado
        });
      }
      return acc;
    }, [] as {id: number, name: string}[]);
    
    return of(states.sort((a, b) => a.name.localeCompare(b.name)));
  }
}

