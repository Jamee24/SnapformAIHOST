import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { Observable } from 'rxjs';
import { ALL_MATTERS_QUERY } from './queries';


@Injectable({
    providedIn: 'root'
})


export class GraphQlService {
    constructor(
        private apollo: Apollo
    ) { }


  public getAllMatter(): any {
        this.apollo
            .watchQuery({ query: ALL_MATTERS_QUERY })
            .valueChanges.subscribe((result: any) => {
               return result.data.mattersList.nodes;
            });
    }
}