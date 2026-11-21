import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { WorkflowBuilderApiService } from '../services/workflow-builder-api.service';
import { WorkflowBuilderPageComponent } from './workflow-builder-page.component';

describe('WorkflowBuilderPageComponent', () => {
  let fixture: ComponentFixture<WorkflowBuilderPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowBuilderPageComponent],
      providers: [
        {
          provide: WorkflowBuilderApiService,
          useValue: {
            getConfiguration: () => of(null),
            saveConfiguration: (configuration: unknown) => of(configuration),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowBuilderPageComponent);
    fixture.detectChanges();
  });

  it('recreates a deleted Yes branch when connecting a condition', () => {
    const component = fixture.componentInstance;
    component.addNode('condition');
    const conditionId = component.nodes()[0].id;
    component.addNode('task');
    const firstTargetId = component.nodes()[1].id;
    component.addNode('task');
    const secondTargetId = component.nodes()[2].id;

    component.beginConnection(conditionId);
    component.activateNode(firstTargetId);
    component.beginConnection(conditionId);
    component.activateNode(secondTargetId);

    expect(component.connections().map((connection) => connection.branch)).toEqual([
      'Yes',
      'No',
    ]);

    component.removeConnection(component.connections()[0].id);
    component.beginConnection(conditionId);
    component.activateNode(firstTargetId);

    expect(component.connections().map((connection) => connection.branch)).toEqual([
      'No',
      'Yes',
    ]);
  });
});
